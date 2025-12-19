# GUIA DE DESARROLLO SENIOR - RISINCOME ARCHITECTURE

> Documento de referencia para Claude Code. Usar como plantilla para futuros proyectos NFT.
> Extraido del proyecto Risincome-Refactorizada (rama2-refactorizada)

---

## INDICE

1. [Arquitectura General](#1-arquitectura-general)
2. [Backend - Estructura y Patrones](#2-backend---estructura-y-patrones)
3. [Frontend - Estructura y Patrones](#3-frontend---estructura-y-patrones)
4. [Seguridad](#4-seguridad)
5. [Testing](#5-testing)
6. [Calidad de Codigo - SonarQube](#6-calidad-de-codigo---sonarqube)
7. [Configuracion ESLint/TypeScript](#7-configuracion-eslinttypescript)
8. [Convenciones de Nombrado](#8-convenciones-de-nombrado)
9. [Mejores Practicas](#9-mejores-practicas)
10. [Checklist Pre-Commit](#10-checklist-pre-commit)
11. [**GESTION DE CONTEXTO Y DOCUMENTACION (OBLIGATORIO)**](#11-gestion-de-contexto-y-documentacion-del-proyecto-obligatorio)

---

## 1. ARQUITECTURA GENERAL

### Stack Tecnologico

```
BACKEND                          FRONTEND
--------                         --------
Node.js + TypeScript            React 18 + TypeScript
Express.js                      Tailwind CSS
Sequelize ORM                   React Router v6
PostgreSQL                      i18next (i18n)
JWT (HttpOnly Cookies)          Context API
Winston (Logging)               Quill Editor
Jest (Testing)
```

### Estructura de Carpetas - Monorepo

```
proyecto/
├── backend/
│   ├── controllers/          # Capa HTTP (solo req/res)
│   ├── services/             # Logica de negocio
│   ├── repositories/         # Acceso a datos (Sequelize)
│   ├── models/               # Modelos Sequelize
│   ├── middleware/           # Auth, validacion, rate limiting
│   ├── routes/               # Definicion de rutas
│   ├── dtos/                 # Data Transfer Objects
│   ├── types/                # Tipos TypeScript
│   ├── utils/                # Helpers reutilizables
│   ├── errors/               # Clases de error personalizadas
│   ├── config/               # Configuracion centralizada
│   ├── locales/              # i18n (ES/EN)
│   ├── __tests__/            # Tests unitarios e integracion
│   └── server.ts             # Entry point
│
├── frontend/
│   └── src/
│       ├── App/              # Componente raiz + hooks globales
│       ├── config/           # Rutas API, constantes
│       ├── contexts/         # Estado global (UserContext)
│       ├── features/         # Modulos por funcionalidad
│       │   ├── authentication/
│       │   ├── formularios/
│       │   ├── casos/
│       │   └── users/
│       ├── shared/           # Componentes reutilizables
│       │   ├── components/
│       │   ├── hooks/
│       │   ├── services/
│       │   ├── styles/
│       │   └── utils/
│       ├── types/            # Tipos globales
│       └── i18n/             # Traducciones
│
├── sonar-project.properties  # Configuracion SonarQube
├── .gitlab-ci.yml            # CI/CD
└── package.json              # Scripts monorepo
```

---

## 2. BACKEND - ESTRUCTURA Y PATRONES

### 2.1 Arquitectura en Capas

```
HTTP Request
    ↓
[Middleware Chain]
    ├── authenticateToken     (Verificar JWT)
    ├── checkRole            (Verificar permisos)
    ├── rateLimiter          (Rate limiting)
    └── validateRequiredFields (Validar input)
    ↓
[Controller]                  (Solo maneja req/res, max 20-30 lineas)
    ↓
[Service]                     (Logica de negocio, orquestacion)
    ↓
[Repository]                  (Queries a BD, abstraccion de datos)
    ↓
[Model]                       (Definicion Sequelize)
    ↓
Database
```

### 2.2 Controller - Ejemplo

```typescript
// backend/controllers/userController.ts

interface AuthenticatedRequest extends Request {
	user?: JWTPayload;
	targetUser?: any; // Usuario cargado por middleware
}

/**
 * Controller: Solo maneja HTTP
 * - Maximo 20-30 lineas
 * - Delega logica a servicios
 * - Aplica DTOs a respuestas
 */
export const createUser = async (
	req: AuthenticatedRequest,
	res: Response
): Promise<void> => {
	const userData = req.body;
	const { empresaId } = req.user || {};

	try {
		// Delegar a servicio
		const newUser = await userService.createUser(userData, empresaId!);

		// Aplicar DTO (nunca exponer passwords, tokens, etc)
		const safeUser = toPublic(newUser);

		return sendSuccess(
			res,
			{
				user: safeUser,
				message: 'Usuario creado exitosamente',
			},
			201
		);
	} catch (error: any) {
		logger.error('Error en createUser', { error: error.message });
		return sendError(res, 'Error al crear usuario');
	}
};
```

### 2.3 Service - Ejemplo

```typescript
// backend/services/authService.ts

/**
 * Service: Logica de negocio
 * - Funciones pequenas y especializadas
 * - Usa repositories para datos
 * - Logging detallado
 */
async function findUserByUsername(
	username: string
): Promise<UserInstance | null> {
	logger.info(`Buscando usuario: ${username}`);

	const user = await userRepository.findByUsernameWithCompany(username);

	if (user) {
		logger.info(`Usuario encontrado: ${user.username}`);
	} else {
		logger.warn(`Usuario NO encontrado: ${username}`);
	}

	return user;
}

async function validatePassword(
	password: string,
	hashedPassword: string
): Promise<boolean> {
	try {
		const isValid = await bcrypt.compare(password, hashedPassword);
		return isValid;
	} catch (error: any) {
		logger.error('Error en bcrypt.compare()', { error: error.message });
		throw new Error('Error al validar credenciales');
	}
}

function hashPassword(password: string, rounds: number = 10): string {
	return bcrypt.hashSync(password, rounds);
}

export { findUserByUsername, validatePassword, hashPassword };
```

### 2.4 Repository - Ejemplo

```typescript
// backend/repositories/userRepository.ts

/**
 * Repository: Acceso a datos
 * - Abstrae queries de BD
 * - Facilita testing con mocks
 * - Permite cambiar BD sin tocar servicios
 */
class UserRepository {
	async findById(userId: number): Promise<UserInstance | null> {
		return await User.findByPk(userId, {
			include: [
				{
					model: Empresa,
					as: 'empresa',
					attributes: ['id', 'nombre'],
				},
			],
		});
	}

	async findByUsernameWithCompany(
		username: string
	): Promise<UserInstance | null> {
		return await User.findOne({
			where: { username },
			attributes: [
				'id',
				'username',
				'password',
				'idioma',
				'areas',
				'empresaId',
			],
			include: [
				{
					model: Empresa,
					as: 'empresa',
					attributes: ['nombre'],
				},
			],
		});
	}

	async create(
		userData: CreateUserData,
		empresaId: number
	): Promise<UserInstance> {
		return await User.create({ ...userData, empresaId });
	}

	async getPaginated(
		empresaId: number,
		page: number = 1,
		limit: number = 20
	): Promise<{ rows: UserInstance[]; count: number }> {
		const offset = (page - 1) * limit;

		return await User.findAndCountAll({
			where: { empresaId },
			offset,
			limit,
			order: [['nombre', 'ASC']],
		});
	}
}

export default new UserRepository();
```

### 2.5 DTOs (Data Transfer Objects)

```typescript
// backend/utils/userFormatters.ts

// Campos que NUNCA se exponen
const SENSITIVE_FIELDS = ['password', 'resetToken', 'resetTokenExpiry'];

/**
 * DTO BASE: Elimina datos sensibles
 */
export function toSafe(user: any): any {
	if (!user) return null;
	const safeUser = { ...(user.toJSON ? user.toJSON() : user) };
	for (const field of SENSITIVE_FIELDS) {
		delete safeUser[field];
	}
	return safeUser;
}

/**
 * DTO LISTA: Para GET /api/users (listado)
 */
export function toList(user: any): Record<string, any> | null {
	if (!user) return null;
	const safe = toSafe(user);

	return {
		id: safe.id,
		nombre: safe.nombre,
		apellidos: safe.apellidos,
		email: safe.email,
		username: safe.username,
		areas: safe.areas || [],
	};
}

/**
 * DTO DETALLE: Para GET /api/users/:id
 */
export function toDetailed(user: any): Record<string, any> | null {
	if (!user) return null;
	const safe = toSafe(user);

	return {
		...toList(user),
		departamentos: safe.departamentos || {},
		idioma: safe.idioma || 'ES',
		firstLogin: safe.firstLogin || false,
		createdAt: safe.createdAt,
		updatedAt: safe.updatedAt,
	};
}

/**
 * DTO BATCH: Aplicar DTO a array
 */
export function toBatch<T, R>(
	items: T[],
	transformer: (item: T) => R | null
): R[] {
	return items.map(transformer).filter((item): item is R => item !== null);
}
```

### 2.6 Middleware de Validacion

```typescript
// backend/middleware/validators.ts

/**
 * Validador generico: Campos requeridos
 */
export const validateRequiredFields = (fields: string[]): RequestHandler => {
	return (req: Request, res: Response, next: NextFunction): void => {
		const missingFields: string[] = [];

		for (const field of fields) {
			const value = req.body[field] || req.query[field] || req.params[field];

			if (!value || (typeof value === 'string' && value.trim() === '')) {
				missingFields.push(field);
			}
		}

		if (missingFields.length > 0) {
			logger.warn('Campos requeridos faltantes', { missingFields });
			sendBadRequest(res, `Campos faltantes: ${missingFields.join(', ')}`);
			return;
		}

		next();
	};
};

/**
 * Validador generico: Sanitizacion de strings
 */
export const validateAndSanitizeStrings = (
	fields: string[],
	options: { minLength?: number; maxLength?: number } = {}
): RequestHandler => {
	const { minLength = 1, maxLength = 500 } = options;

	return (req: Request, res: Response, next: NextFunction): void => {
		for (const field of fields) {
			const value = req.body[field];
			if (!value) continue;

			if (typeof value !== 'string') {
				sendBadRequest(res, `${field} debe ser string`);
				return;
			}

			if (value.length < minLength || value.length > maxLength) {
				sendBadRequest(res, `${field}: longitud invalida`);
				return;
			}

			// Sanitizar y reemplazar
			req.body[field] = sanitizeString(value);
		}

		next();
	};
};

/**
 * Uso en rutas:
 */
router.post(
	'/',
	authenticateToken,
	onlySystemOrSuperAdmin,
	userManagementLimiter,
	validateRequiredFields(['nombre', 'email', 'username']),
	validateAndSanitizeStrings(['nombre', 'apellidos'], { maxLength: 100 }),
	userController.createUser
);
```

### 2.7 Errores Personalizados

```typescript
// backend/errors/customErrors.ts

export class ValidationError extends Error {
	statusCode: number = 400;
	constructor(message: string) {
		super(message);
		this.name = 'ValidationError';
	}
}

export class NotFoundError extends Error {
	statusCode: number = 404;
	constructor(message: string) {
		super(message);
		this.name = 'NotFoundError';
	}
}

export class UnauthorizedError extends Error {
	statusCode: number = 401;
	constructor(message: string) {
		super(message);
		this.name = 'UnauthorizedError';
	}
}

export class ForbiddenError extends Error {
	statusCode: number = 403;
	constructor(message: string) {
		super(message);
		this.name = 'ForbiddenError';
	}
}

// Uso en servicios:
if (!user) {
	throw new NotFoundError('Usuario no encontrado');
}
```

### 2.8 Respuestas Estandarizadas

```typescript
// backend/utils/responseHelpers.ts

export const sendSuccess = (
	res: Response,
	data: any,
	statusCode: number = 200
): void => {
	res.status(statusCode).json(data);
};

export const sendError = (
	res: Response,
	message: string,
	statusCode: number = 500
): void => {
	res.status(statusCode).json({ error: message });
};

export const sendNotFound = (
	res: Response,
	resource: string = 'Recurso'
): void => {
	res.status(404).json({
		error: 'No encontrado',
		message: `${resource} no encontrado`,
	});
};

export const sendBadRequest = (res: Response, message: string): void => {
	res.status(400).json({ error: message });
};

export const sendForbidden = (
	res: Response,
	message: string = 'Acceso denegado'
): void => {
	res.status(403).json({ error: message });
};
```

### 2.9 Logging Profesional

```typescript
// backend/utils/logger/index.ts

const logger = winston.createLogger({
	level: process.env.LOG_LEVEL || 'info',
	format: winston.format.combine(
		winston.format.timestamp(),
		winston.format.json()
	),
	transports: [
		// Errores en archivo separado
		new winston.transports.File({
			filename: 'logs/error.log',
			level: 'error',
			maxsize: 5242880, // 5MB con rotacion
			maxFiles: 5,
		}),
		// Todos los logs
		new winston.transports.File({
			filename: 'logs/combined.log',
			maxsize: 5242880,
			maxFiles: 5,
		}),
	],
	// Captura excepciones no manejadas
	exceptionHandlers: [
		new winston.transports.File({ filename: 'logs/exceptions.log' }),
	],
	rejectionHandlers: [
		new winston.transports.File({ filename: 'logs/rejections.log' }),
	],
});

// En desarrollo, tambien consola
if (process.env.NODE_ENV !== 'production') {
	logger.add(
		new winston.transports.Console({
			format: winston.format.colorize({ all: true }),
		})
	);
}

export default logger;
```

---

## 3. FRONTEND - ESTRUCTURA Y PATRONES

### 3.1 Feature-Based Architecture

```
src/features/[feature]/
├── components/           # Componentes del feature
│   ├── SimpleComponent.tsx
│   └── ComplexComponent/
│       ├── index.tsx
│       ├── hooks/
│       ├── utils/
│       └── components/
├── pages/               # Entry points de rutas
├── hooks/               # Custom hooks del feature
├── services/            # API calls
├── utils/               # Helpers
├── config/              # Constantes
└── types/               # Tipos locales
```

### 3.2 Custom Hook - Data Fetching

```typescript
// src/shared/hooks/useApiData.ts

interface UseApiDataOptions<T> {
	enabled?: boolean;
	onSuccess?: (data: T) => void;
	onError?: (error: Error) => void;
}

interface UseApiDataReturn<T> {
	data: T | null;
	error: string | null;
	loading: boolean;
	refetch: () => Promise<void>;
}

export function useApiData<T>(
	fetcher: () => Promise<T>,
	deps: any[],
	options: UseApiDataOptions<T> = {}
): UseApiDataReturn<T> {
	const { enabled = true, onSuccess, onError } = options;

	const [data, setData] = useState<T | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const isMountedRef = useRef(true);

	const fetchData = useCallback(async () => {
		if (!enabled) return;

		setLoading(true);
		setError(null);

		try {
			const result = await fetcher();

			if (isMountedRef.current) {
				setData(result);
				onSuccess?.(result);
			}
		} catch (err: any) {
			if (isMountedRef.current) {
				setError(err.message);
				onError?.(err);
			}
		} finally {
			if (isMountedRef.current) {
				setLoading(false);
			}
		}
	}, [enabled, fetcher, onSuccess, onError]);

	useEffect(() => {
		fetchData();
		return () => {
			isMountedRef.current = false;
		};
	}, deps);

	return { data, error, loading, refetch: fetchData };
}

// USO:
const {
	data: users,
	loading,
	error,
} = useApiData(() => fetchWithAuth('/api/users'), [companyId], {
	enabled: !!companyId,
});
```

### 3.3 Context con Hooks Especializados

```typescript
// src/contexts/UserContext.tsx

interface UserContextType {
	userId: number | null;
	area: Area | Area[] | null;
	permissions: UserPermissions | null;
	empresa: string | null;
	language: Language | null;
	loading: boolean;
	error: string | null;
	refetchUserData: () => Promise<void>;
}

const UserContext = createContext<UserContextType | null>(null);

export const UserProvider: React.FC<{ children: ReactNode }> = ({
	children,
}) => {
	const [state, setState] = useState<UserContextType>({
		userId: null,
		area: null,
		permissions: null,
		empresa: null,
		language: null,
		loading: true,
		error: null,
		refetchUserData: async () => {},
	});

	const fetchUserData = useCallback(async () => {
		try {
			const response = await fetchWithAuth('/api/auth/me');
			const data = await response.json();

			setState((prev) => ({
				...prev,
				userId: data.userId,
				area: data.area,
				permissions: data.permissions,
				empresa: data.empresa,
				language: data.idioma,
				loading: false,
			}));
		} catch (error) {
			setState((prev) => ({ ...prev, error: 'Error', loading: false }));
		}
	}, []);

	useEffect(() => {
		fetchUserData();
	}, [fetchUserData]);

	const value = useMemo(
		() => ({
			...state,
			refetchUserData: fetchUserData,
		}),
		[state, fetchUserData]
	);

	return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

// Hook principal
export const useUser = (): UserContextType => {
	const context = useContext(UserContext);
	if (!context) throw new Error('useUser debe usarse dentro de UserProvider');
	return context;
};

// Hooks especializados (evitan re-renders)
export const useUserArea = () => {
	const { area, loading } = useUser();
	return useMemo(() => ({ area, loading }), [area, loading]);
};

export const useUserPermissions = () => {
	const { permissions, loading } = useUser();
	return useMemo(() => ({ permissions, loading }), [permissions, loading]);
};

export const useUserId = () => {
	const { userId, loading } = useUser();
	return useMemo(() => ({ userId, loading }), [userId, loading]);
};
```

### 3.4 Design Tokens (Estilos Centralizados)

```typescript
// src/shared/styles/tokens.ts

export const designTokens = {
	// Botones
	buttons: {
		primary: `bg-blue-600 text-white px-4 py-2 rounded-lg font-medium
              hover:bg-blue-700 transition-colors duration-200
              disabled:opacity-50 disabled:cursor-not-allowed`,
		secondary: `bg-gray-100 text-gray-700 px-4 py-2 rounded-lg
                hover:bg-gray-200 transition-colors`,
		danger: `bg-red-600 text-white px-4 py-2 rounded-lg
             hover:bg-red-700 transition-colors`,
	},

	// Inputs
	inputs: {
		text: `w-full px-4 py-2 border border-gray-300 rounded-lg
           focus:ring-2 focus:ring-blue-500 focus:border-transparent`,
	},

	// Contenedores
	containers: {
		card: `bg-white rounded-lg shadow-sm border border-gray-200`,
		cardWithPadding: `bg-white rounded-lg shadow-sm border border-gray-200 p-6`,
	},

	// Layout
	layout: {
		flexCenter: 'flex items-center justify-center',
		flexBetween: 'flex items-center justify-between',
		grid2Cols: 'grid grid-cols-1 md:grid-cols-2 gap-6',
	},

	// Tipografia
	typography: {
		h1: 'text-3xl font-bold text-gray-900',
		h2: 'text-2xl font-bold text-gray-900',
		body: 'text-base text-gray-700',
		small: 'text-sm text-gray-500',
	},

	// Badges
	badges: {
		success:
			'px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800',
		warning:
			'px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800',
		error: 'px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800',
	},
};

export const { buttons, inputs, containers, layout, typography, badges } =
	designTokens;

// USO en componentes:
import { buttons, containers } from '@/shared/styles/tokens';

const MyComponent = () => (
	<div className={containers.card}>
		<button className={buttons.primary}>Click</button>
	</div>
);
```

### 3.5 Estilos por Feature

```typescript
// src/shared/styles/userFormStyles.ts

import { buttons, inputs, containers, layout } from './tokens';

export const userFormStyles = {
	container: `${containers.cardWithPadding} max-w-2xl mx-auto`,
	title: 'text-2xl font-bold text-gray-900 mb-6',
	form: 'space-y-6',

	fieldGroup: 'space-y-2',
	label: 'block text-sm font-medium text-gray-700',
	input: inputs.text,
	error: 'text-sm text-red-600 mt-1',

	buttonGroup: `${layout.flexBetween} mt-8`,
	submitButton: buttons.primary,
	cancelButton: buttons.secondary,
};

// USO:
import { userFormStyles as styles } from '@/shared/styles/userFormStyles';

const UserForm = () => (
	<div className={styles.container}>
		<h1 className={styles.title}>Crear Usuario</h1>
		<form className={styles.form}>
			<div className={styles.fieldGroup}>
				<label className={styles.label}>Nombre</label>
				<input className={styles.input} />
			</div>
			<div className={styles.buttonGroup}>
				<button className={styles.cancelButton}>Cancelar</button>
				<button className={styles.submitButton}>Guardar</button>
			</div>
		</form>
	</div>
);
```

### 3.6 Fetch con Refresh Automatico

```typescript
// src/shared/utils/helpers/fetchUtils.ts

/**
 * Fetch con autenticacion y refresh automatico
 * - Si 401 -> intenta refresh + retry
 * - Si refresh falla -> logout automatico
 */
export const fetchWithAuth = async (
	url: string,
	options: RequestInit = {},
	retryCount: number = 0
): Promise<Response> => {
	const defaultOptions: RequestInit = {
		credentials: 'include', // Enviar cookies
		headers: {
			'Content-Type': 'application/json',
			...options.headers,
		},
	};

	try {
		const response = await fetch(url, { ...defaultOptions, ...options });

		if (response.status === 401 && retryCount === 0) {
			const refreshSuccess = await authRefreshService.refreshAccessToken();

			if (refreshSuccess) {
				return fetchWithAuth(url, options, retryCount + 1);
			}
		}

		return response;
	} catch (error) {
		console.error('Network error:', error);
		throw error;
	}
};
```

### 3.7 Componente con Props Tipadas

```typescript
// src/features/users/components/UserCard.tsx

interface UserCardProps {
	user: User;
	onEdit?: (userId: ID) => void;
	onDelete?: (userId: ID) => Promise<void>;
	showActions?: boolean;
	className?: string;
}

const UserCard: React.FC<UserCardProps> = ({
	user,
	onEdit,
	onDelete,
	showActions = true,
	className = '',
}) => {
	const handleDelete = useCallback(async () => {
		if (onDelete) {
			await onDelete(user.id);
		}
	}, [onDelete, user.id]);

	return (
		<div className={`${styles.card} ${className}`}>
			<div className={styles.header}>
				<h3 className={styles.name}>{user.nombre}</h3>
				<span className={badges.info}>{user.area}</span>
			</div>

			<p className={styles.email}>{user.email}</p>

			{showActions && (
				<div className={styles.actions}>
					{onEdit && (
						<button
							className={buttons.secondary}
							onClick={() => onEdit(user.id)}>
							Editar
						</button>
					)}
					{onDelete && (
						<button
							className={buttons.danger}
							onClick={handleDelete}>
							Eliminar
						</button>
					)}
				</div>
			)}
		</div>
	);
};

export default memo(UserCard);
```

### 3.8 Rutas API Centralizadas

```typescript
// src/config/routes/routeConfig.ts

const BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
const API = `${BASE_URL}/api`;

// Auth
export const ROUTE_AUTH_LOGIN = `${API}/auth/login`;
export const ROUTE_AUTH_LOGOUT = `${API}/auth/logout`;
export const ROUTE_AUTH_ME = `${API}/auth/me`;
export const ROUTE_AUTH_REFRESH = `${API}/auth/refresh`;

// Users
export const ROUTE_USERS = `${API}/users`;
export const ROUTE_USER_BY_ID = (id: ID) => `${API}/users/${id}`;

// NFT (ejemplo para tus proyectos)
export const ROUTE_NFT_LIST = `${API}/nft`;
export const ROUTE_NFT_BY_ID = (id: ID) => `${API}/nft/${id}`;
export const ROUTE_NFT_MINT = `${API}/nft/mint`;
export const ROUTE_NFT_TRANSFER = `${API}/nft/transfer`;
```

---

## 4. SEGURIDAD

### 4.1 Backend - Helmet y Headers

```typescript
// backend/server.ts

app.use(
	helmet({
		contentSecurityPolicy: {
			directives: {
				defaultSrc: ["'self'"],
				styleSrc: ["'self'", "'unsafe-inline'"],
				scriptSrc: ["'self'"],
				imgSrc: ["'self'", 'data:', 'https:'],
			},
		},
		frameguard: { action: 'deny' },
		hsts: {
			maxAge: 31536000,
			includeSubDomains: true,
			preload: true,
		},
		noSniff: true,
		referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
	})
);

app.disable('x-powered-by');
```

### 4.2 JWT en HttpOnly Cookies

```typescript
// backend/controllers/authController.ts

const login = async (req: Request, res: Response) => {
	const { username, password } = req.body;

	const user = await authService.findUserByUsername(username);
	if (!user) return sendBadRequest(res, 'Credenciales invalidas');

	const isValid = await authService.validatePassword(password, user.password);
	if (!isValid) return sendBadRequest(res, 'Credenciales invalidas');

	const token = jwt.sign(
		{ userId: user.id, username: user.username, empresaId: user.empresaId },
		process.env.JWT_SECRET!,
		{ expiresIn: '15m' }
	);

	// HttpOnly cookie - NO accesible desde JavaScript
	res.cookie('token', token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'strict',
		maxAge: 15 * 60 * 1000,
	});

	return sendSuccess(res, { user: toPublic(user) });
};
```

### 4.3 Rate Limiting

```typescript
// backend/middleware/rateLimiter.ts

import rateLimit from 'express-rate-limit';

// Login: 5 intentos fallidos por 15 min
export const loginLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	max: 5,
	skipSuccessfulRequests: true,
	handler: (req, res) => {
		res.status(429).json({
			error: 'Demasiados intentos',
			message: 'Intenta de nuevo en 15 minutos',
		});
	},
});

// Operaciones sensibles: 3 por minuto
export const sensitiveOperationLimiter = rateLimit({
	windowMs: 60 * 1000,
	max: 3,
});

// API general: 100 por minuto
export const apiLimiter = rateLimit({
	windowMs: 60 * 1000,
	max: 100,
});
```

### 4.4 Validacion de Input (WHITELIST)

```typescript
// backend/utils/inputValidator.ts

// WHITELIST pattern - solo permitir lo conocido
const VALID_AREAS = ['ESG', 'MedioAmbiental', 'Social', 'Governance'] as const;

export function isValidArea(area: string): boolean {
	return VALID_AREAS.includes(area as any);
}

// Sanitizacion de strings
export function sanitizeString(input: any): string {
	if (typeof input !== 'string') return '';

	return input
		.trim()
		.replace(/[<>]/g, '') // Prevenir XSS
		.slice(0, 1000); // Limitar longitud
}

// Validacion de email
export function validateEmail(email: string): boolean {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return emailRegex.test(email) && email.length <= 255;
}

// Validacion de ID (solo numeros)
export function validateId(id: any): boolean {
	const numId = Number(id);
	return !isNaN(numId) && numId > 0 && Number.isInteger(numId);
}
```

### 4.5 Validacion de Variables de Entorno

```typescript
// backend/config/envValidator.ts

const REQUIRED_VARS = [
	'JWT_SECRET',
	'DATABASE_URL',
	'SMTP_HOST',
	'SMTP_USER',
	'SMTP_PASS',
];

const REQUIRED_IN_PRODUCTION = ['ALLOWED_ORIGINS', 'FRONTEND_URL'];

export function validateEnv(): void {
	const errors: string[] = [];

	for (const varName of REQUIRED_VARS) {
		if (!process.env[varName]) {
			errors.push(`Falta: ${varName}`);
		}
	}

	// JWT_SECRET minimo 16 caracteres
	const jwtSecret = process.env.JWT_SECRET;
	if (jwtSecret && jwtSecret.length < 16) {
		errors.push('JWT_SECRET muy corto (min 16 caracteres)');
	}

	if (process.env.NODE_ENV === 'production') {
		for (const varName of REQUIRED_IN_PRODUCTION) {
			if (!process.env[varName]) {
				errors.push(`Falta en produccion: ${varName}`);
			}
		}
	}

	if (errors.length > 0) {
		console.error('ERROR DE CONFIGURACION:');
		errors.forEach((e) => console.error(`  - ${e}`));
		process.exit(1);
	}
}
```

### 4.6 Autorizacion por Roles

```typescript
// backend/middleware/authorization.ts

export const checkRole = (allowedRoles: string[]): RequestHandler => {
	return (req: Request, res: Response, next: NextFunction): void => {
		const userAreas = (req as any).user?.area || [];

		const hasRole = allowedRoles.some((role) =>
			Array.isArray(userAreas) ? userAreas.includes(role) : userAreas === role
		);

		if (!hasRole) {
			logger.warn('Acceso denegado', {
				userId: (req as any).user?.userId,
				required: allowedRoles,
				actual: userAreas,
			});
			return sendForbidden(res, 'Rol insuficiente');
		}

		next();
	};
};

// Aliases
export const onlyAdmin = checkRole(['Admin', 'SuperAdmin']);
export const onlySuperAdmin = checkRole(['SuperAdmin']);

// Verificar misma empresa (Network Isolation)
export const checkSameCompany = async (
	req: Request,
	res: Response,
	next: NextFunction
): Promise<void> => {
	const targetId = req.params.id;
	const currentEmpresaId = (req as any).user?.empresaId;

	const targetUser = await User.findByPk(targetId);

	if (!targetUser) {
		return sendNotFound(res, 'Usuario');
	}

	if (targetUser.empresaId !== currentEmpresaId) {
		logger.warn('Intento de acceso cross-company', {
			currentUser: (req as any).user?.userId,
			targetUser: targetId,
		});
		return sendForbidden(res, 'No puedes acceder a usuarios de otra empresa');
	}

	(req as any).targetUser = targetUser;
	next();
};
```

---

## 5. TESTING

### 5.1 Estructura de Tests

```
backend/__tests__/
├── controllers/          # Tests de controllers (HTTP)
├── services/            # Tests de servicios (logica)
│   └── authService.test.ts
├── repositories/        # Tests de repositories (queries)
├── middleware/          # Tests de middlewares
│   └── authMiddleware.test.ts
├── utils/               # Tests de utilidades
│   └── inputValidator.test.ts
├── integration/         # Tests E2E
│   └── auth.api.test.ts
└── fixtures/            # Datos de prueba
    └── seeds.ts
```

### 5.2 Test de Service (Ejemplo)

```typescript
// backend/__tests__/services/authService.test.ts

// Mocks ANTES de imports
jest.mock('bcryptjs', () => ({
	compare: jest.fn(),
	hashSync: jest.fn(),
}));

jest.mock('../../repositories/userRepository', () => ({
	findByUsernameWithCompany: jest.fn(),
	findById: jest.fn(),
}));

import bcrypt from 'bcryptjs';
import * as authService from '../../services/authService';
import userRepository from '../../repositories/userRepository';

describe('authService', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	describe('validatePassword', () => {
		test('debe retornar true para password valido', async () => {
			(bcrypt.compare as jest.Mock).mockResolvedValue(true);

			const result = await authService.validatePassword('test123', 'hashed');

			expect(result).toBe(true);
			expect(bcrypt.compare).toHaveBeenCalledWith('test123', 'hashed');
		});

		test('debe retornar false para password invalido', async () => {
			(bcrypt.compare as jest.Mock).mockResolvedValue(false);

			const result = await authService.validatePassword('wrong', 'hashed');

			expect(result).toBe(false);
		});

		test('debe lanzar error si bcrypt falla', async () => {
			(bcrypt.compare as jest.Mock).mockRejectedValue(
				new Error('bcrypt error')
			);

			await expect(
				authService.validatePassword('test', 'hashed')
			).rejects.toThrow('Error al validar credenciales');
		});
	});

	describe('findUserByUsername', () => {
		test('debe retornar usuario si existe', async () => {
			const mockUser = { id: 1, username: 'test' };
			(userRepository.findByUsernameWithCompany as jest.Mock).mockResolvedValue(
				mockUser
			);

			const result = await authService.findUserByUsername('test');

			expect(result).toEqual(mockUser);
			expect(userRepository.findByUsernameWithCompany).toHaveBeenCalledWith(
				'test'
			);
		});

		test('debe retornar null si no existe', async () => {
			(userRepository.findByUsernameWithCompany as jest.Mock).mockResolvedValue(
				null
			);

			const result = await authService.findUserByUsername('noexiste');

			expect(result).toBeNull();
		});
	});
});
```

### 5.3 Test de Middleware (Ejemplo)

```typescript
// backend/__tests__/middleware/authMiddleware.test.ts

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import authenticateToken from '../../middleware/authMiddleware';

jest.mock('jsonwebtoken');

describe('authMiddleware', () => {
	let mockReq: Partial<Request>;
	let mockRes: Partial<Response>;
	let nextFn: NextFunction;

	beforeEach(() => {
		mockReq = {
			cookies: {},
			url: '/test',
			method: 'GET',
			ip: '127.0.0.1',
		};
		mockRes = {
			status: jest.fn().mockReturnThis(),
			json: jest.fn(),
		};
		nextFn = jest.fn();
		jest.clearAllMocks();
	});

	test('debe denegar acceso si no hay token', () => {
		authenticateToken(mockReq as Request, mockRes as Response, nextFn);

		expect(mockRes.status).toHaveBeenCalledWith(401);
		expect(mockRes.json).toHaveBeenCalledWith({
			message: 'Token no encontrado',
		});
		expect(nextFn).not.toHaveBeenCalled();
	});

	test('debe permitir acceso con token valido', () => {
		const decoded = { userId: 1, username: 'test' };
		mockReq.cookies = { token: 'valid-token' };
		(jwt.verify as jest.Mock).mockReturnValue(decoded);

		authenticateToken(mockReq as Request, mockRes as Response, nextFn);

		expect((mockReq as any).user).toEqual(decoded);
		expect(nextFn).toHaveBeenCalled();
	});

	test('debe denegar acceso con token invalido', () => {
		mockReq.cookies = { token: 'invalid-token' };
		(jwt.verify as jest.Mock).mockImplementation(() => {
			throw new Error('invalid');
		});

		authenticateToken(mockReq as Request, mockRes as Response, nextFn);

		expect(mockRes.status).toHaveBeenCalledWith(401);
		expect(nextFn).not.toHaveBeenCalled();
	});
});
```

### 5.4 Test de Validador (Ejemplo)

```typescript
// backend/__tests__/utils/inputValidator.test.ts

import {
	isValidArea,
	sanitizeString,
	validateEmail,
	validateId,
} from '../../utils/inputValidator';

describe('inputValidator', () => {
	describe('isValidArea', () => {
		test('debe aceptar areas validas', () => {
			expect(isValidArea('ESG')).toBe(true);
			expect(isValidArea('MedioAmbiental')).toBe(true);
		});

		test('debe rechazar areas invalidas', () => {
			expect(isValidArea('HACKER')).toBe(false);
			expect(isValidArea('')).toBe(false);
			expect(isValidArea("'; DROP TABLE users; --")).toBe(false);
		});
	});

	describe('sanitizeString', () => {
		test('debe limpiar caracteres peligrosos', () => {
			expect(sanitizeString('<script>alert(1)</script>')).toBe(
				'scriptalert(1)/script'
			);
		});

		test('debe hacer trim', () => {
			expect(sanitizeString('  texto  ')).toBe('texto');
		});

		test('debe limitar longitud', () => {
			const longString = 'a'.repeat(2000);
			expect(sanitizeString(longString).length).toBe(1000);
		});

		test('debe retornar string vacio para no-strings', () => {
			expect(sanitizeString(null)).toBe('');
			expect(sanitizeString(undefined)).toBe('');
			expect(sanitizeString(123)).toBe('');
		});
	});

	describe('validateEmail', () => {
		test('debe aceptar emails validos', () => {
			expect(validateEmail('test@example.com')).toBe(true);
			expect(validateEmail('user.name@domain.co')).toBe(true);
		});

		test('debe rechazar emails invalidos', () => {
			expect(validateEmail('invalido')).toBe(false);
			expect(validateEmail('@domain.com')).toBe(false);
			expect(validateEmail('test@')).toBe(false);
		});
	});

	describe('validateId', () => {
		test('debe aceptar IDs validos', () => {
			expect(validateId(1)).toBe(true);
			expect(validateId('123')).toBe(true);
		});

		test('debe rechazar IDs invalidos', () => {
			expect(validateId(0)).toBe(false);
			expect(validateId(-1)).toBe(false);
			expect(validateId('abc')).toBe(false);
			expect(validateId(1.5)).toBe(false);
		});
	});
});
```

### 5.5 Configuracion Jest

```typescript
// backend/jest.config.ts

export default {
	preset: 'ts-jest',
	testEnvironment: 'node',
	roots: ['<rootDir>/__tests__'],
	testMatch: ['**/*.test.ts'],
	moduleFileExtensions: ['ts', 'js', 'json'],

	collectCoverage: true,
	collectCoverageFrom: [
		'controllers/**/*.ts',
		'services/**/*.ts',
		'repositories/**/*.ts',
		'middleware/**/*.ts',
		'utils/**/*.ts',
		'!**/*.d.ts',
	],
	coverageDirectory: 'coverage',
	coverageReporters: ['text', 'lcov', 'html'],

	// Umbral minimo de cobertura
	coverageThreshold: {
		global: {
			branches: 70,
			functions: 70,
			lines: 70,
			statements: 70,
		},
	},

	setupFilesAfterEnv: ['<rootDir>/__tests__/setup.ts'],

	// Limpiar mocks entre tests
	clearMocks: true,
	restoreMocks: true,
};
```

---

## 6. CALIDAD DE CODIGO - SONARQUBE

### 6.1 Configuracion SonarQube

```properties
# sonar-project.properties

sonar.projectKey=mi-proyecto-nft
sonar.projectName=Mi Proyecto NFT
sonar.projectVersion=1.0.0

# Codigo fuente
sonar.sources=backend,frontend/src
sonar.exclusions=**/node_modules/**,**/dist/**,**/build/**,**/*.test.ts,**/__tests__/**

# Tests
sonar.tests=backend/__tests__,frontend/src/**/*.test.tsx
sonar.test.inclusions=**/*.test.ts,**/*.test.tsx

# Cobertura
sonar.javascript.lcov.reportPaths=backend/coverage/lcov.info,frontend/coverage/lcov.info

# TypeScript
sonar.typescript.tsconfigPaths=backend/tsconfig.json,frontend/tsconfig.json

# Duplicacion - excluir datos/config
sonar.cpd.exclusions=**/config/**,**/locales/**,**/*.json

# Quality Gate
sonar.qualitygate.wait=true
```

### 6.2 Reglas SonarQube a Cumplir

| Metrica         | Umbral | Descripcion              |
| --------------- | ------ | ------------------------ |
| Bugs            | 0      | Sin bugs en codigo nuevo |
| Vulnerabilities | 0      | Sin vulnerabilidades     |
| Code Smells     | A      | Mantener rating A        |
| Coverage        | >70%   | Cobertura de tests       |
| Duplications    | <3%    | Codigo duplicado         |
| Complexity      | <15    | Complejidad ciclomatica  |

### 6.3 Evitar Code Smells Comunes

```typescript
// MAL: Complejidad alta (muchos if/else)
function processUser(user: User) {
	if (user.type === 'admin') {
		if (user.active) {
			if (user.verified) {
				// ...
			}
		}
	}
}

// BIEN: Extraer a funciones
function processUser(user: User) {
	if (!canProcess(user)) return;
	doProcess(user);
}

function canProcess(user: User): boolean {
	return user.type === 'admin' && user.active && user.verified;
}

// MAL: Codigo duplicado
const users = data.map((u) => ({ id: u.id, name: u.name, email: u.email }));
const admins = adminData.map((a) => ({
	id: a.id,
	name: a.name,
	email: a.email,
}));

// BIEN: Extraer funcion
const mapToBasicUser = (u: any) => ({ id: u.id, name: u.name, email: u.email });
const users = data.map(mapToBasicUser);
const admins = adminData.map(mapToBasicUser);

// MAL: Funcion muy larga (>30 lineas)
async function createUserAndNotify(data) {
	// 100 lineas de codigo...
}

// BIEN: Dividir en funciones
async function createUserAndNotify(data) {
	const user = await createUser(data);
	await sendWelcomeEmail(user);
	await notifyAdmins(user);
	return user;
}
```

---

## 7. CONFIGURACION ESLINT/TYPESCRIPT

### 7.1 ESLint Backend

```json
// backend/.eslintrc.json
{
	"env": {
		"node": true,
		"es2021": true,
		"jest": true
	},
	"extends": ["eslint:recommended", "@typescript-eslint/recommended"],
	"parser": "@typescript-eslint/parser",
	"parserOptions": {
		"ecmaVersion": "latest",
		"sourceType": "module",
		"project": "./tsconfig.json"
	},
	"plugins": ["@typescript-eslint"],
	"rules": {
		// Errores
		"no-console": "warn",
		"no-debugger": "error",
		"no-unused-vars": "off",
		"@typescript-eslint/no-unused-vars": [
			"warn",
			{
				"argsIgnorePattern": "^_",
				"varsIgnorePattern": "^_"
			}
		],

		// Seguridad
		"no-eval": "error",
		"no-implied-eval": "error",
		"no-new-func": "error",

		// Estilo
		"semi": ["error", "always"],
		"quotes": ["error", "single"],
		"indent": ["error", 2],
		"max-len": ["warn", { "code": 100 }],

		// TypeScript
		"@typescript-eslint/explicit-function-return-type": "warn",
		"@typescript-eslint/no-explicit-any": "warn",
		"@typescript-eslint/no-non-null-assertion": "warn"
	},
	"overrides": [
		{
			"files": ["__tests__/**/*.ts"],
			"rules": {
				"@typescript-eslint/no-explicit-any": "off"
			}
		}
	]
}
```

### 7.2 ESLint Frontend

```json
// frontend/.eslintrc.json
{
	"extends": ["react-app", "react-app/jest", "@typescript-eslint/recommended"],
	"rules": {
		"no-console": "error",
		"no-debugger": "error",
		"no-alert": "warn",

		// React
		"react-hooks/rules-of-hooks": "error",
		"react-hooks/exhaustive-deps": "warn",
		"react/jsx-no-target-blank": "error",

		// TypeScript
		"@typescript-eslint/no-unused-vars": [
			"warn",
			{
				"argsIgnorePattern": "^_"
			}
		],
		"@typescript-eslint/no-explicit-any": "warn"
	}
}
```

### 7.3 TypeScript Config Backend

```json
// backend/tsconfig.json
{
	"compilerOptions": {
		"target": "ES2021",
		"module": "commonjs",
		"lib": ["ES2021"],
		"outDir": "./dist",
		"rootDir": "./",

		// Strict
		"strict": true,
		"noImplicitAny": true,
		"strictNullChecks": true,
		"strictFunctionTypes": true,
		"noImplicitReturns": true,
		"noUnusedLocals": true,
		"noUnusedParameters": true,

		// Modulos
		"esModuleInterop": true,
		"resolveJsonModule": true,
		"moduleResolution": "node",

		// Path aliases
		"baseUrl": "./",
		"paths": {
			"@controllers/*": ["controllers/*"],
			"@services/*": ["services/*"],
			"@repositories/*": ["repositories/*"],
			"@middleware/*": ["middleware/*"],
			"@utils/*": ["utils/*"],
			"@types/*": ["types/*"]
		},

		// Output
		"declaration": true,
		"declarationMap": true,
		"sourceMap": true,

		// Types
		"types": ["node", "express", "jest"]
	},
	"include": ["**/*.ts"],
	"exclude": ["node_modules", "dist", "__tests__"]
}
```

### 7.4 TypeScript Config Frontend

```json
// frontend/tsconfig.json
{
	"compilerOptions": {
		"target": "ES2020",
		"lib": ["dom", "dom.iterable", "esnext"],
		"jsx": "react-jsx",
		"module": "esnext",
		"moduleResolution": "node",

		// Strict
		"strict": true,
		"noImplicitAny": true,
		"strictNullChecks": true,

		// Interop
		"esModuleInterop": true,
		"allowSyntheticDefaultImports": true,
		"resolveJsonModule": true,
		"isolatedModules": true,

		// Path aliases
		"baseUrl": "src",
		"paths": {
			"@/*": ["*"],
			"@components/*": ["shared/components/*"],
			"@hooks/*": ["shared/hooks/*"],
			"@utils/*": ["shared/utils/*"],
			"@types/*": ["types/*"]
		},

		// Output
		"noEmit": true,
		"skipLibCheck": true
	},
	"include": ["src"]
}
```

---

## 8. CONVENCIONES DE NOMBRADO

### 8.1 Archivos y Carpetas

| Tipo              | Convencion         | Ejemplo               |
| ----------------- | ------------------ | --------------------- |
| Carpetas          | kebab-case         | `user-management/`    |
| Componentes React | PascalCase         | `UserCard.tsx`        |
| Hooks             | camelCase con use  | `useApiData.ts`       |
| Servicios backend | camelCase          | `authService.ts`      |
| Controllers       | camelCase          | `userController.ts`   |
| Repositories      | camelCase          | `userRepository.ts`   |
| Modelos           | PascalCase         | `User.ts`             |
| Utils             | camelCase          | `inputValidator.ts`   |
| Types             | kebab-case         | `user.types.ts`       |
| Tests             | \*.test.ts         | `authService.test.ts` |
| Estilos           | camelCase + Styles | `userFormStyles.ts`   |

### 8.2 Variables y Funciones

```typescript
// Constantes globales: UPPER_SNAKE_CASE
const MAX_RETRY_ATTEMPTS = 3;
const API_BASE_URL = 'https://api.example.com';

// Variables: camelCase
const userId = 123;
const isAuthenticated = true;

// Funciones: camelCase (verbo + sustantivo)
async function fetchUserById(id: number) {}
function validateEmail(email: string) {}
function calculateTotalPrice(items: Item[]) {}

// Booleanos: is/has/can/should prefix
const isValid = true;
const hasPermission = false;
const canEdit = true;
const shouldRefetch = false;

// Handlers: handle + accion
const handleSubmit = () => {};
const handleUserClick = () => {};
const handleInputChange = () => {};

// Arrays: plural
const users = [];
const formErrors = [];

// Objetos/Records: singular descriptivo
const userById = { 1: user1, 2: user2 };
const permissionsByRole = { admin: [], user: [] };
```

### 8.3 Interfaces y Types

```typescript
// Interfaces: PascalCase, sin prefijo I
interface User {
	id: number;
	name: string;
}

// Props: ComponentName + Props
interface UserCardProps {
	user: User;
	onEdit: () => void;
}

// Context: ContextName + Type/Value
interface UserContextType {
	user: User | null;
	loading: boolean;
}

// Types de union/alias: PascalCase
type UserRole = 'admin' | 'user' | 'guest';
type ID = string | number;

// Generics: T, K, V o nombres descriptivos
interface ApiResponse<TData> {
	data: TData;
	error: string | null;
}
```

### 8.4 Endpoints API

```typescript
// REST: plural para recursos
GET    /api/users          // Listar
GET    /api/users/:id      // Obtener uno
POST   /api/users          // Crear
PUT    /api/users/:id      // Actualizar completo
PATCH  /api/users/:id      // Actualizar parcial
DELETE /api/users/:id      // Eliminar

// Acciones especiales: verbo
POST   /api/users/:id/activate
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/nft/mint
POST   /api/nft/:id/transfer

// Filtros y paginacion: query params
GET    /api/users?page=1&limit=20
GET    /api/users?role=admin&status=active
GET    /api/nft?owner=0x123&collection=abc
```

---

## 9. MEJORES PRACTICAS

### 9.1 Codigo Limpio

```typescript
// 1. Funciones pequenas (max 20-30 lineas)
// MAL
async function processUserRegistration(data) {
	// 100 lineas de codigo
}

// BIEN
async function processUserRegistration(data) {
	const validated = validateUserData(data);
	const user = await createUser(validated);
	await sendWelcomeEmail(user);
	await notifyAdmins(user);
	return user;
}

// 2. Early return para reducir anidamiento
// MAL
function getDiscount(user) {
	if (user) {
		if (user.isPremium) {
			if (user.yearsActive > 5) {
				return 0.3;
			} else {
				return 0.2;
			}
		} else {
			return 0.1;
		}
	}
	return 0;
}

// BIEN
function getDiscount(user) {
	if (!user) return 0;
	if (!user.isPremium) return 0.1;
	if (user.yearsActive > 5) return 0.3;
	return 0.2;
}

// 3. Nombres descriptivos
// MAL
const d = new Date();
const u = users.filter((x) => x.a);
const fn = (a, b) => a + b;

// BIEN
const currentDate = new Date();
const activeUsers = users.filter((user) => user.isActive);
const calculateSum = (price, tax) => price + tax;

// 4. Evitar magic numbers
// MAL
if (user.role === 1) {
}
setTimeout(() => {}, 86400000);

// BIEN
const ROLE_ADMIN = 1;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
if (user.role === ROLE_ADMIN) {
}
setTimeout(() => {}, ONE_DAY_MS);
```

### 9.2 Manejo de Errores

```typescript
// 1. Try-catch especifico
// MAL
try {
	await doEverything();
} catch (e) {
	console.log(e);
}

// BIEN
try {
	const user = await userService.findById(id);
	const result = await processUser(user);
	return result;
} catch (error) {
	if (error instanceof NotFoundError) {
		logger.warn('Usuario no encontrado', { id });
		throw error;
	}
	if (error instanceof ValidationError) {
		logger.warn('Datos invalidos', { error: error.message });
		throw error;
	}
	logger.error('Error inesperado', { error });
	throw new Error('Error al procesar usuario');
}

// 2. No silenciar errores
// MAL
try {
	await riskyOperation();
} catch (e) {
	// silencio...
}

// BIEN
try {
	await riskyOperation();
} catch (error) {
	logger.error('Error en riskyOperation', { error });
	// Decidir: re-throw, retornar default, o manejar
}

// 3. Errores con contexto
// MAL
throw new Error('Failed');

// BIEN
throw new ValidationError(`Email invalido: ${email}`);
throw new NotFoundError(`Usuario ${userId} no encontrado`);
```

### 9.3 Async/Await

```typescript
// 1. Usar Promise.all para operaciones paralelas
// MAL (secuencial)
const users = await fetchUsers();
const posts = await fetchPosts();
const comments = await fetchComments();

// BIEN (paralelo)
const [users, posts, comments] = await Promise.all([
	fetchUsers(),
	fetchPosts(),
	fetchComments(),
]);

// 2. Promise.allSettled cuando algunas pueden fallar
const results = await Promise.allSettled([
	fetchUser(1),
	fetchUser(2),
	fetchUser(3),
]);

const successfulUsers = results
	.filter((r) => r.status === 'fulfilled')
	.map((r) => r.value);

// 3. Evitar await en loops (n+1 queries)
// MAL
for (const id of userIds) {
	const user = await fetchUser(id);
	results.push(user);
}

// BIEN
const results = await Promise.all(userIds.map((id) => fetchUser(id)));
```

### 9.4 React Patterns

```typescript
// 1. Memoizacion estrategica
// Componentes que reciben muchos props
export default memo(UserCard);

// Callbacks estables
const handleClick = useCallback(() => {
	doSomething(id);
}, [id]);

// Calculos costosos
const filteredUsers = useMemo(() => {
	return users.filter((u) => u.name.includes(search));
}, [users, search]);

// 2. Custom hooks para logica reutilizable
// Extraer logica compleja de componentes
function useUserData(userId: number) {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		fetchUser(userId)
			.then(setUser)
			.catch(setError)
			.finally(() => setLoading(false));
	}, [userId]);

	return { user, loading, error };
}

// 3. Composicion sobre herencia
// Componentes pequenos y componibles
const Card = ({ children }) => <div className={styles.card}>{children}</div>;
const CardHeader = ({ children }) => (
	<div className={styles.header}>{children}</div>
);
const CardBody = ({ children }) => (
	<div className={styles.body}>{children}</div>
);

// Uso
<Card>
	<CardHeader>Titulo</CardHeader>
	<CardBody>Contenido</CardBody>
</Card>;
```

### 9.5 Base de Datos

```typescript
// 1. Seleccionar solo campos necesarios
// MAL
const user = await User.findByPk(id);

// BIEN
const user = await User.findByPk(id, {
	attributes: ['id', 'name', 'email'],
});

// 2. Paginacion siempre
// MAL
const allUsers = await User.findAll();

// BIEN
const users = await User.findAndCountAll({
	offset: (page - 1) * limit,
	limit,
	order: [['createdAt', 'DESC']],
});

// 3. Transacciones para operaciones multiples
const transaction = await sequelize.transaction();
try {
	await User.create(userData, { transaction });
	await Wallet.create(walletData, { transaction });
	await transaction.commit();
} catch (error) {
	await transaction.rollback();
	throw error;
}

// 4. Indices para queries frecuentes
// En migraciones
await queryInterface.addIndex('Users', ['email'], { unique: true });
await queryInterface.addIndex('NFTs', ['owner', 'collection']);
```

---

## 10. CHECKLIST PRE-COMMIT

### Antes de hacer commit, verificar:

#### Codigo

- [ ] Sin `console.log` en produccion (usar logger)
- [ ] Sin `any` innecesarios en TypeScript
- [ ] Sin variables no usadas
- [ ] Funciones < 30 lineas
- [ ] Nombres descriptivos
- [ ] Early returns donde aplique

#### Seguridad

- [ ] Inputs validados y sanitizados
- [ ] Sin datos sensibles en logs
- [ ] DTOs aplicados (sin passwords en respuestas)
- [ ] Rutas protegidas con auth/permisos

#### Tests

- [ ] Tests para nueva funcionalidad
- [ ] Tests existentes pasan
- [ ] Cobertura > 70%

#### Calidad

- [ ] ESLint sin errores: `npm run lint`
- [ ] TypeScript sin errores: `npm run typecheck`
- [ ] Build exitoso: `npm run build`

#### Git

- [ ] Commits atomicos (una cosa por commit)
- [ ] Mensajes descriptivos
- [ ] Branch actualizada con main

---

## COMANDOS UTILES

```bash
# Backend
cd backend
npm run dev              # Desarrollo con hot reload
npm run build            # Compilar TypeScript
npm run test             # Ejecutar tests
npm run test:coverage    # Tests con cobertura
npm run lint             # Verificar ESLint
npm run lint:fix         # Arreglar ESLint
npm run typecheck        # Verificar TypeScript
npm run migrate          # Ejecutar migraciones

# Frontend
cd frontend
npm start                # Desarrollo
npm run build            # Build produccion
npm run test             # Tests
npm run lint             # ESLint

# SonarQube (desde raiz)
sonar-scanner            # Ejecutar analisis

# Docker (si aplica)
docker-compose up -d     # Levantar servicios
docker-compose logs -f   # Ver logs
```

---

## PLANTILLA PARA NUEVOS PROYECTOS NFT

Cuando inicies un nuevo proyecto, copia esta estructura:

```
mi-proyecto-nft/
├── backend/
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── models/
│   ├── middleware/
│   ├── routes/
│   ├── types/
│   ├── utils/
│   ├── errors/
│   ├── config/
│   ├── __tests__/
│   ├── server.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── .eslintrc.json
│   └── jest.config.ts
│
├── frontend/
│   └── src/
│       ├── App/
│       ├── config/
│       ├── contexts/
│       ├── features/
│       │   ├── authentication/
│       │   ├── nft/
│       │   ├── marketplace/
│       │   └── wallet/
│       ├── shared/
│       │   ├── components/
│       │   ├── hooks/
│       │   ├── services/
│       │   ├── styles/
│       │   └── utils/
│       ├── types/
│       └── i18n/
│
├── sonar-project.properties
├── docker-compose.yml
└── README.md
```

## 11. GESTION DE CONTEXTO Y DOCUMENTACION DEL PROYECTO (OBLIGATORIO)

> **IMPORTANTE**: Esta seccion es de cumplimiento OBLIGATORIO para Claude Code.
> Antes de escribir UNA SOLA linea de codigo, se deben crear estos documentos.

### 11.1 Documentos Requeridos

Al iniciar CUALQUIER proyecto nuevo, Claude DEBE crear estos dos archivos en la raiz:

```
proyecto/
├── ROADMAP.md              # Plan general del proyecto
├── ESTADO_PROYECTO.md      # Estado actual y progreso
└── ... (resto del proyecto)
```

---

### 11.2 ROADMAP.md - Estructura Obligatoria

````markdown
# ROADMAP - [Nombre del Proyecto]

> Ultima actualizacion: [FECHA]
> Version: [VERSION]

## 1. VISION GENERAL

### 1.1 Descripcion del Proyecto

[Descripcion clara de que hace la aplicacion]

### 1.2 Stack Tecnologico

- Frontend: [tecnologias]
- Backend: [tecnologias]
- Base de datos: [tecnologia]
- Otros: [servicios externos, APIs, etc]

---

## 2. MODULOS DEL SISTEMA

### MODULO 1: [Nombre del Modulo]

**Prioridad**: Alta | Media | Baja
**Dependencias**: [otros modulos de los que depende]

#### Funcionalidades:

- [ ] Funcionalidad 1.1
- [ ] Funcionalidad 1.2
- [ ] Funcionalidad 1.3

#### Endpoints API (si aplica):

| Metodo | Ruta     | Descripcion |
| ------ | -------- | ----------- |
| GET    | /api/... | ...         |
| POST   | /api/... | ...         |

#### Modelos de Base de Datos:

```typescript
// Nombre: NombreModelo
{
  id: number (PK, auto-increment)
  campo1: string (NOT NULL, max 100)
  campo2: number (DEFAULT 0)
  campo3: boolean (DEFAULT false)
  createdAt: timestamp
  updatedAt: timestamp

  // Relaciones
  -> belongsTo: OtroModelo (FK: otroModeloId)
  -> hasMany: OtroModelo2
}
```
````

#### Componentes Frontend:

- ComponenteA.tsx - [descripcion]
- ComponenteB.tsx - [descripcion]

#### Servicios/Funciones Clave:

| Archivo        | Funcion         | Descripcion           |
| -------------- | --------------- | --------------------- |
| userService.ts | createUser()    | Crea un nuevo usuario |
| authService.ts | validateToken() | Valida JWT            |

---

### MODULO 2: [Nombre]

[Repetir estructura anterior]

---

## 3. FASES DE DESARROLLO

### FASE 1: MVP / Core

- [ ] Modulo X
- [ ] Modulo Y

### FASE 2: Features Secundarias

- [ ] Modulo Z

### FASE 3: Optimizacion y Extras

- [ ] Mejoras de rendimiento
- [ ] Features adicionales

---

## 4. DECISIONES DE ARQUITECTURA

### Decision 1: [Titulo]

**Contexto**: [Por que se necesitaba tomar esta decision]
**Decision**: [Que se decidio]
**Alternativas descartadas**: [Otras opciones consideradas]
**Consecuencias**: [Impacto de la decision]

---

## 5. INTEGRACIONES EXTERNAS

| Servicio | Proposito | Credenciales en   |
| -------- | --------- | ----------------- |
| Stripe   | Pagos     | .env.STRIPE_KEY   |
| SendGrid | Emails    | .env.SENDGRID_KEY |

---

## 6. VARIABLES DE ENTORNO REQUERIDAS

```env
# Base de datos
DATABASE_URL=

# Autenticacion
JWT_SECRET=
JWT_EXPIRES_IN=

# Servicios externos
API_KEY_SERVICIO=
```

````

---

### 11.3 ESTADO_PROYECTO.md - Estructura Obligatoria

```markdown
# ESTADO DEL PROYECTO - [Nombre]

> **Ultima sesion**: [FECHA Y HORA]
> **Ultima accion realizada**: [Descripcion breve]

---

## 1. PROGRESO ACTUAL

### Resumen Visual
````

MODULO 1: [Autenticacion] [##########] 100%
MODULO 2: [Dashboard] [######----] 60%
MODULO 3: [Pagos] [##--------] 20%
MODULO 4: [Reportes] [----------] 0%

````

### Estado Detallado por Modulo

#### MODULO: [Nombre]
**Estado**: Completado | En progreso | Pendiente | Bloqueado
**Progreso**: X%
**Ultima modificacion**: [fecha]

**Tareas completadas**:
- [x] Tarea 1
- [x] Tarea 2

**En progreso**:
- [ ] Tarea 3 (detenido en: [descripcion del punto exacto])

**Pendiente**:
- [ ] Tarea 4
- [ ] Tarea 5

**Bloqueadores** (si hay):
- Bloqueador 1: [descripcion y que se necesita para resolverlo]

---

## 2. ULTIMO PUNTO DE TRABAJO

### Archivo(s) en los que se estaba trabajando:
- `src/services/paymentService.ts` - Implementando funcion processPayment()
- `src/components/CheckoutForm.tsx` - Conectando con el servicio

### Linea/Funcion exacta:
```typescript
// paymentService.ts:45
// Se estaba implementando la validacion de tarjeta
async function validateCard(cardData: CardInput): Promise<boolean> {
  // TODO: Implementar validacion con Stripe
  // SIGUIENTE PASO: Llamar a stripe.paymentMethods.create()
}
````

### Contexto necesario para continuar:

1. El usuario eligio Stripe como procesador de pagos
2. Se necesita usar la API de Payment Intents
3. El frontend ya tiene el formulario, falta conectar

---

## 3. REGISTRO DE CAMBIOS RECIENTES

### [FECHA] - Sesion X

**Duracion aprox**: [tiempo]
**Cambios realizados**:

- Creado modelo User con campos: id, email, password, name
- Implementado endpoint POST /api/auth/register
- Creado componente RegisterForm.tsx
- Configurado validacion con Zod

**Archivos modificados**:

- src/models/User.ts (NUEVO)
- src/routes/authRoutes.ts (MODIFICADO)
- src/components/RegisterForm.tsx (NUEVO)

**Decisiones tomadas**:

- Se uso bcrypt para hashear passwords (12 rounds)
- Validacion de email con regex estandar

---

## 4. REFERENCIAS RAPIDAS

### Modelos de BD Actuales

| Modelo | Campos principales              | Relaciones      |
| ------ | ------------------------------- | --------------- |
| User   | id, email, password, name, role | hasMany: Order  |
| Order  | id, total, status, userId       | belongsTo: User |

### Funciones Importantes

| Servicio    | Funcion         | Ubicacion                  |
| ----------- | --------------- | -------------------------- |
| authService | hashPassword()  | services/authService.ts:23 |
| authService | generateToken() | services/authService.ts:45 |
| userService | createUser()    | services/userService.ts:12 |

### Endpoints Implementados

| Estado | Metodo | Ruta               | Handler                 |
| ------ | ------ | ------------------ | ----------------------- |
| OK     | POST   | /api/auth/register | authController.register |
| OK     | POST   | /api/auth/login    | authController.login    |
| WIP    | GET    | /api/users/me      | userController.getMe    |
| TODO   | PUT    | /api/users/:id     | -                       |

### Componentes Creados

| Componente | Props                  | Ubicacion                    |
| ---------- | ---------------------- | ---------------------------- |
| Button     | variant, size, onClick | shared/components/Button.tsx |
| Input      | type, label, error     | shared/components/Input.tsx  |

---

## 5. PROBLEMAS CONOCIDOS / DEUDA TECNICA

| ID  | Descripcion                         | Prioridad | Archivo        |
| --- | ----------------------------------- | --------- | -------------- |
| 1   | Falta validacion de email duplicado | Alta      | userService.ts |
| 2   | No hay rate limiting en login       | Media     | authRoutes.ts  |
| 3   | Mejorar tipado en responses         | Baja      | types/api.ts   |

---

## 6. NOTAS PARA PROXIMA SESION

- Continuar con la integracion de Stripe
- El usuario menciono que quiere notificaciones por email
- Revisar el issue #23 del repo (si aplica)
- **IMPORTANTE**: No olvidar implementar logout antes de pagos

```

---

### 11.4 Proceso Obligatorio al Iniciar Proyecto (CUESTIONARIO GUIADO)

> **CRITICO**: Cuando un usuario pida crear un proyecto/app/MVP, Claude
> NO debe empezar a programar inmediatamente. PRIMERO debe hacer TODAS las preguntas.
>
> **IMPORTANTE**: Este proceso debe ser tan claro que hasta un desarrollador junior
> pueda seguirlo sin problemas. Claude debe GUIAR al usuario paso a paso.
>
> **FORMATO**: Para cada pregunta, Claude da opciones numeradas con recomendaciones.
> El usuario puede elegir un numero, o escribir algo diferente si prefiere otra cosa.

Cuando el usuario diga algo como:
- "Hazme una app de..."
- "Crea un proyecto para..."
- "Necesito un MVP de..."
- "Desarrolla una plataforma de..."

Claude DEBE seguir este proceso de preguntas en **8 FASES**:

---

#### FASE 1: INFORMACION BASICA DEL PROYECTO

```
¡Perfecto! Antes de escribir una sola linea de codigo, necesito
hacerte algunas preguntas para entender bien el proyecto y crear
un roadmap solido. Vamos paso a paso.

═══════════════════════════════════════════════════════════════
📋 FASE 1: INFORMACION BASICA
═══════════════════════════════════════════════════════════════

**PREGUNTA 1: Nombre del Proyecto**
¿Como quieres que se llame tu aplicacion?
(Ejemplo: MiApp, TaskManager, EcoShop, etc.)

**PREGUNTA 2: Descripcion del Problema**
En 2-3 frases:
- ¿Que problema resuelve tu aplicacion?
- ¿Para quien lo resuelve?

**PREGUNTA 3: Tipo de Aplicacion**
¿Que tipo de aplicacion necesitas?

  1. 🌐 Web (navegador) ← [RECOMENDADO para empezar]
  2. 📱 Movil nativa (iOS/Android con React Native/Flutter)
  3. 📱 Movil hibrida (Ionic, Capacitor)
  4. 💻 Desktop (Electron para Windows/Mac/Linux)
  5. 🌐📱 Web + Movil (PWA - Progressive Web App)
  6. 🔧 Otro (especifica)

👉 Escribe el numero o describe lo que necesitas.
   Mi recomendacion: Opcion 1 (Web) para validar la idea rapidamente.
   ¿Estas de acuerdo o prefieres otra?
```

---

#### FASE 2: USUARIOS Y ROLES

```
═══════════════════════════════════════════════════════════════
👥 FASE 2: USUARIOS Y ROLES
═══════════════════════════════════════════════════════════════

**PREGUNTA 4: Tipos de Usuario**
¿Quien va a usar la aplicacion? Puedes elegir varios:

  1. 👤 Usuario normal (cliente final que usa la app)
  2. 👑 Administrador (gestiona todo el sistema)
  3. 🛡️ Moderador (gestiona contenido/usuarios)
  4. 👻 Invitado (puede ver sin registrarse)
  5. 🏢 Empresa/Organizacion (cuenta con multiples usuarios)
  6. 🔧 Otros roles: [especifica cuales]

👉 Ejemplo: "1, 2, 4" o "Usuario, Admin y Vendedor"

**PREGUNTA 5: Sistema de Autenticacion**
¿Como quieres que los usuarios inicien sesion?

  1. 📧 Email + Contraseña ← [BASICO - siempre util]
  2. 🔗 Solo redes sociales (Google, Facebook, GitHub, etc.)
  3. 📧🔗 Email + Redes sociales ← [RECOMENDADO - mejor UX]
  4. ✨ Magic Links (email sin contraseña)
  5. 📱 Telefono + SMS (tipo WhatsApp)
  6. 🔐 SSO empresarial (SAML, LDAP)
  7. ❌ Sin autenticacion (app 100% publica)
  8. 🔧 Otro (especifica)

👉 Mi recomendacion: Opcion 3 (Email + Google como minimo).
   ¿Que prefieres?

**PREGUNTA 6: Verificacion de Email**
¿Los usuarios deben verificar su email al registrarse?

  1. ✅ Si, obligatorio ← [RECOMENDADO para produccion]
  2. ⏳ Si, pero pueden usar la app mientras tanto
  3. ❌ No, registro directo sin verificacion
  4. 🔧 Depende del tipo de usuario

**PREGUNTA 7: Recuperacion de Contraseña**
¿Necesitas sistema de "Olvide mi contraseña"?

  1. ✅ Si ← [RECOMENDADO - los usuarios lo esperan]
  2. ❌ No (si solo usas redes sociales/magic links)
```

---

#### FASE 3: FUNCIONALIDADES PRINCIPALES

```
═══════════════════════════════════════════════════════════════
⚡ FASE 3: FUNCIONALIDADES PRINCIPALES
═══════════════════════════════════════════════════════════════

**PREGUNTA 8: Funcionalidades CORE (Obligatorias)**
Listame las 3-5 funcionalidades MAS IMPORTANTES de tu app.
Sin estas funcionalidades, la app NO tendria sentido.

📝 Ejemplo para una app de tareas:
   - Crear, editar y eliminar tareas
   - Marcar tareas como completadas
   - Organizar tareas por proyectos/categorias
   - Ver historial de tareas
   - Buscar tareas

📝 Ejemplo para un e-commerce:
   - Catalogo de productos con busqueda
   - Carrito de compras
   - Proceso de checkout/pago
   - Historial de pedidos
   - Panel de admin para gestionar productos

👉 Ahora dime las tuyas (minimo 3, maximo 7):

**PREGUNTA 9: Funcionalidades SECUNDARIAS (Deseables)**
¿Que funcionalidades te gustaria tener pero NO son criticas para
el lanzamiento inicial? Estas las podemos hacer despues.

📝 Ejemplos comunes:
   - Notificaciones push/email
   - Modo oscuro
   - Exportar datos (PDF, Excel)
   - Sistema de comentarios
   - Valoraciones/reviews
   - Dashboard con estadisticas
   - Multi-idioma

👉 Lista las que quieras (pueden ser 0):

**PREGUNTA 10: MVP Minimo Viable**
De TODO lo que mencionaste, ¿cual es el MINIMO ABSOLUTO que
necesitas para poder empezar a usar/probar la app?

Piensa: "Si solo pudiera tener 2-3 cosas funcionando, ¿cuales serian?"
```

---

#### FASE 4: STACK TECNOLOGICO (FRONTEND)

```
═══════════════════════════════════════════════════════════════
🎨 FASE 4: STACK TECNOLOGICO - FRONTEND
═══════════════════════════════════════════════════════════════

**PREGUNTA 11: Framework Frontend**
¿Que tecnologia quieres para el frontend?

  1. ⚛️ React ← [RECOMENDADO - ecosistema enorme, facil]
  2. ⚛️ Next.js ← [RECOMENDADO si necesitas SEO/SSR]
  3. 💚 Vue.js (mas simple que React)
  4. 💚 Nuxt (Vue con SSR, como Next para React)
  5. 🅰️ Angular (enterprise, mas complejo)
  6. 🔶 Svelte (moderno, muy rapido)
  7. 📄 Solo HTML/CSS/JS (sin framework)
  8. 🤖 El que TU recomiendas para mi proyecto
  9. 🔧 Otro (especifica)

💡 Mi recomendacion segun tu proyecto:
   - Si necesitas SEO (blog, landing, e-commerce): Next.js
   - Si es una app tipo dashboard/SPA: React
   - Si es algo pequeño y rapido: Vue o Svelte

👉 ¿Cual eliges? Puedes decir "8" para que yo decida.

**PREGUNTA 12: Framework de Estilos CSS**
¿Como quieres manejar los estilos?

  1. 🎨 Tailwind CSS ← [RECOMENDADO - rapido, flexible, popular]
  2. 💅 Styled Components / Emotion (CSS-in-JS)
  3. 📦 CSS Modules (CSS tradicional con scope)
  4. 🎨 SASS/SCSS (CSS con superpoderes)
  5. 🅱️ Bootstrap (rapido pero generico)
  6. 🎯 Material UI (componentes de Google)
  7. 🌈 Chakra UI (componentes accesibles)
  8. 🐜 Ant Design (enterprise, muy completo)
  9. 🎨 shadcn/ui ← [RECOMENDADO con Tailwind - moderno]
  10. 📄 CSS puro
  11. 🤖 El que TU recomiendas
  12. 🔧 Otro (especifica)

💡 Mi recomendacion: Tailwind CSS + shadcn/ui para desarrollo rapido
   y un look moderno sin sacrificar personalización.

**PREGUNTA 13: Lenguaje**
¿TypeScript o JavaScript?

  1. 📘 TypeScript ← [RECOMENDADO - menos bugs, mejor DX]
  2. 📒 JavaScript (mas rapido de escribir inicialmente)

💡 Recomiendo TypeScript. Previene muchos errores y facilita
   el mantenimiento. ¿Estas de acuerdo?
```

---

#### FASE 5: STACK TECNOLOGICO (BACKEND)

```
═══════════════════════════════════════════════════════════════
🔧 FASE 5: STACK TECNOLOGICO - BACKEND
═══════════════════════════════════════════════════════════════

**PREGUNTA 14: Framework Backend**
¿Que tecnologia quieres para el backend/API?

  1. 🟢 Node.js + Express ← [RECOMENDADO si frontend es JS/TS]
  2. 🟢 Node.js + Fastify (mas rapido que Express)
  3. 🟢 Node.js + NestJS (enterprise, muy estructurado)
  4. ⚫ Next.js API Routes ← [RECOMENDADO para proyectos pequeños-medianos]
  5. 🐍 Python + FastAPI ← [RECOMENDADO si hay ML/IA]
  6. 🐍 Python + Django (baterias incluidas)
  7. 🐍 Python + Flask (minimalista)
  8. 🔵 Go + Gin/Fiber (muy performante)
  9. 💎 Ruby on Rails (desarrollo muy rapido)
  10. ☕ Java + Spring Boot (enterprise)
  11. 🦀 Rust + Actix (maximo rendimiento)
  12. ❌ Sin backend propio (uso servicios externos)
  13. 🤖 El que TU recomiendas
  14. 🔧 Otro (especifica)

💡 Mi recomendacion:
   - Si usas Next.js: API Routes integradas (todo en uno)
   - Si necesitas API separada: Node.js + Express/Fastify
   - Si hay IA/ML: Python + FastAPI

**PREGUNTA 15: Base de Datos**
¿Que base de datos prefieres?

  1. 🐘 PostgreSQL ← [RECOMENDADO - robusto, SQL, gratis]
  2. 🐬 MySQL / MariaDB (muy popular, SQL)
  3. 🍃 MongoDB ← [RECOMENDADO si datos muy flexibles/JSON]
  4. 📁 SQLite (solo desarrollo o apps muy pequeñas)
  5. 🔥 Supabase ← [RECOMENDADO para MVPs - PostgreSQL + Auth + Storage]
  6. 🔥 Firebase (NoSQL + tiempo real, ecosistema Google)
  7. 🌍 PlanetScale (MySQL serverless, escala automatica)
  8. 🚀 Neon (PostgreSQL serverless)
  9. 🔴 Redis (para cache/sesiones, no principal)
  10. 🤖 El que TU recomiendas
  11. 🔧 Otro (especifica)

💡 Mi recomendacion:
   - MVP rapido con auth incluido: Supabase
   - Proyecto a largo plazo: PostgreSQL
   - Datos muy flexibles: MongoDB

**PREGUNTA 16: ORM / Query Builder**
¿Como quieres interactuar con la base de datos?

  1. 🔷 Prisma ← [RECOMENDADO - tipado, migraciones, facil]
  2. 💧 Drizzle ORM (mas ligero que Prisma, muy tipado)
  3. 🔶 TypeORM (popular, mas tradicional)
  4. 📦 Sequelize (el clasico de Node.js)
  5. 🔧 Knex.js (query builder, mas control)
  6. 📝 SQL directo (maximo control)
  7. 🏗️ El ORM del framework (Django ORM, ActiveRecord, etc.)
  8. 🤖 El que TU recomiendas
  9. 🔧 Otro (especifica)

💡 Recomiendo Prisma para la mayoria de proyectos - excelente DX.
```

---

#### FASE 6: INTEGRACIONES EXTERNAS

```
═══════════════════════════════════════════════════════════════
🔌 FASE 6: INTEGRACIONES Y SERVICIOS EXTERNOS
═══════════════════════════════════════════════════════════════

**PREGUNTA 17: Pagos**
¿La aplicacion necesita procesar pagos?

  1. ❌ No, la app es gratuita
  2. 💳 Si, pagos unicos (comprar productos)
  3. 🔄 Si, suscripciones recurrentes
  4. 💳🔄 Ambos (pagos unicos + suscripciones)
  5. 🤔 Mas adelante, no ahora

Si necesitas pagos, ¿que procesador prefieres?
  A. 💳 Stripe ← [RECOMENDADO - documentacion excelente]
  B. 🅿️ PayPal
  C. 💰 MercadoPago (Latinoamerica)
  D. 🏦 Transferencia bancaria directa
  E. 🪙 Crypto
  F. 🤖 El que TU recomiendas
  G. 🔧 Otro (especifica)

**PREGUNTA 18: Emails Transaccionales**
¿Necesitas enviar emails? (verificacion, notificaciones, etc.)

  1. ❌ No
  2. ✅ Si, solo lo basico (verificacion, reset password)
  3. ✅ Si, emails de marketing tambien
  4. ✅ Si, emails con templates personalizados

Si necesitas emails, ¿que servicio prefieres?
  A. 📧 Resend ← [RECOMENDADO - gratis hasta 3000/mes, API moderna]
  B. 📧 SendGrid (muy popular)
  C. 📧 Mailgun
  D. 📧 AWS SES (mas barato a escala)
  E. 📧 Postmark (excelente deliverability)
  F. 🤖 El que TU recomiendas
  G. 🔧 Otro (especifica)

**PREGUNTA 19: Almacenamiento de Archivos**
¿Los usuarios subiran archivos (imagenes, documentos, videos)?

  1. ❌ No
  2. 🖼️ Solo imagenes de perfil/avatar
  3. 🖼️ Imagenes varias (galeria, productos, etc.)
  4. 📄 Documentos (PDF, Word, Excel)
  5. 🎥 Videos/archivos grandes
  6. 📦 Todo tipo de archivos

Si necesitas almacenamiento, ¿donde prefieres guardarlo?
  A. ☁️ Cloudinary ← [RECOMENDADO para imagenes - optimización automatica]
  B. 🪣 AWS S3 ← [RECOMENDADO para archivos grandes/muchos]
  C. 🔥 Supabase Storage
  D. 🔥 Firebase Storage
  E. ☁️ UploadThing (facil con Next.js)
  F. ☁️ Cloudflare R2 (compatible S3, mas barato)
  G. 🤖 El que TU recomiendas
  H. 🔧 Otro (especifica)

**PREGUNTA 20: Notificaciones Push**
¿Necesitas enviar notificaciones push?

  1. ❌ No
  2. 🌐 Si, solo web (navegador)
  3. 📱 Si, solo movil (iOS/Android)
  4. 🌐📱 Si, ambos
  5. 🤔 Mas adelante, no ahora

**PREGUNTA 21: Otras Integraciones**
¿Necesitas alguna de estas? (puedes elegir varias o ninguna)

  1. 🗺️ Mapas (Google Maps, Mapbox, Leaflet)
  2. 📊 Analytics (Google Analytics, Plausible, Mixpanel)
  3. 💬 Chat en tiempo real (mensajes entre usuarios)
  4. 🔔 Websockets (actualizaciones en tiempo real)
  5. 🤖 IA/LLM (OpenAI, Claude, Gemini)
  6. 📱 SMS (Twilio)
  7. 📹 Videollamadas (Daily, Twilio, Agora)
  8. 📅 Calendario (Google Calendar, Cal.com)
  9. 🔍 Busqueda avanzada (Algolia, MeiliSearch, ElasticSearch)
  10. 📄 Generacion de PDFs
  11. ❌ Ninguna por ahora
  12. 🔧 Otra (especifica)

👉 Escribe los numeros separados por coma: "1, 2, 5" o "ninguna"
```

---

#### FASE 7: UI/UX Y DISENO

```
═══════════════════════════════════════════════════════════════
🎨 FASE 7: INTERFAZ Y EXPERIENCIA DE USUARIO
═══════════════════════════════════════════════════════════════

**PREGUNTA 22: Estilo Visual**
¿Que estilo visual prefieres para la aplicacion?

  1. ⚪ Minimalista y limpio ← [RECOMENDADO - atemporal]
  2. 🏢 Corporativo/Profesional
  3. 🌈 Colorido y llamativo
  4. 🎮 Moderno/Tech/Startup
  5. 🌿 Organico/Natural
  6. 🖤 Oscuro por defecto (dark mode first)
  7. ⚪ Claro por defecto (light mode first)
  8. 🌓 Con toggle dark/light ← [RECOMENDADO - usuarios lo esperan]
  9. 🎨 Tengo diseño en Figma/Adobe XD (compartelo)
  10. 🤖 El que TU recomiendas segun el tipo de app
  11. 🔧 Otro (describe el estilo)

**PREGUNTA 23: Colores Principales**
¿Tienes colores de marca o preferencias?

  1. 🔵 Azul (confianza, profesional)
  2. 🟢 Verde (naturaleza, salud, dinero)
  3. 🟣 Morado (premium, creativo)
  4. 🔴 Rojo (energia, urgencia)
  5. 🟠 Naranja (amigable, juvenil)
  6. ⚫ Neutros (grises, negro, blanco)
  7. 🎨 Tengo colores especificos: [especifica hex o nombre]
  8. 🤖 Eligelos tu segun el tipo de app

**PREGUNTA 24: Dispositivos Principales**
¿Donde se usara principalmente la app?

  1. 💻 Principalmente desktop/laptop
  2. 📱 Principalmente movil
  3. 💻📱 Ambos por igual ← [RECOMENDADO - diseño responsive]
  4. 📺 Tablets principalmente
  5. 📺💻📱 Todos los dispositivos

**PREGUNTA 25: Accesibilidad**
¿Que nivel de accesibilidad necesitas (WCAG)?

  1. ♿ Alto (WCAG AA) - apps publicas/gobierno
  2. 👍 Medio - buenas practicas basicas ← [RECOMENDADO]
  3. 🔧 Basico - lo minimo funcional
  4. ❓ No estoy seguro
```

---

#### FASE 8: DESPLIEGUE Y CONSIDERACIONES FINALES

```
═══════════════════════════════════════════════════════════════
🚀 FASE 8: DESPLIEGUE Y CONSIDERACIONES FINALES
═══════════════════════════════════════════════════════════════

**PREGUNTA 26: Hosting Frontend**
¿Donde quieres desplegar el frontend?

  1. ▲ Vercel ← [RECOMENDADO para React/Next.js - gratis]
  2. 🔷 Netlify (excelente para sitios estaticos)
  3. ☁️ Cloudflare Pages (muy rapido, gratis)
  4. 🟠 AWS Amplify
  5. 🖥️ Servidor propio (VPS)
  6. 🤔 Todavia no lo se
  7. 🤖 El que TU recomiendas
  8. 🔧 Otro (especifica)

**PREGUNTA 27: Hosting Backend/API**
¿Donde quieres desplegar el backend?

  1. ▲ Vercel (serverless) ← [Si usas Next.js API Routes]
  2. 🚂 Railway ← [RECOMENDADO - facil, gratis para empezar]
  3. 🎨 Render (similar a Railway)
  4. 🪁 Fly.io (global, muy rapido)
  5. ☁️ AWS / GCP / Azure (enterprise)
  6. 🌊 DigitalOcean / Linode
  7. 🖥️ VPS propio
  8. 🤔 Todavia no lo se
  9. 🤖 El que TU recomiendas
  10. 🔧 Otro (especifica)

**PREGUNTA 28: Dominio**
¿Ya tienes dominio o lo compraras?

  1. ✅ Ya tengo: [especifica el dominio]
  2. 🛒 Lo comprare cuando este listo
  3. 🆓 Usare el subdominio gratis del hosting por ahora

**PREGUNTA 29: Prioridades de Desarrollo**
Ordena del 1 (mas importante) al 5 (menos importante):

  - ⚡ Velocidad de desarrollo (tener algo funcionando rapido)
  - 📐 Calidad del codigo (mantenible a largo plazo)
  - 🚀 Rendimiento (app muy rapida)
  - 🔒 Seguridad (proteccion de datos)
  - 📈 Escalabilidad (preparado para crecer)

👉 Ejemplo: "Velocidad, Seguridad, Calidad, Rendimiento, Escalabilidad"

**PREGUNTA 30: Presupuesto para Servicios**
¿Cual es tu presupuesto mensual para servicios externos?
(hosting, base de datos, emails, etc.)

  1. 💰 $0 - Solo servicios gratuitos/free tiers
  2. 💵 $1-20/mes - Hobby/proyecto personal
  3. 💵💵 $20-100/mes - Startup temprana
  4. 💵💵💵 $100-500/mes - Negocio en crecimiento
  5. 🏢 $500+/mes - Empresa establecida
  6. 🤷 Flexible segun necesidad

**PREGUNTA 31: ¿Hay algo mas?**
¿Hay algo importante que no te haya preguntado?
- Requisitos legales (GDPR, HIPAA, etc.)
- Limitaciones tecnicas existentes
- Integraciones con sistemas existentes
- Deadlines importantes
- Cualquier otra cosa

👉 Escribe todo lo que consideres relevante, o "nada mas" si
   hemos cubierto todo.
```

---

#### PROCESO DESPUES DE LAS PREGUNTAS

**PASO 1**: Recopilar y revisar TODAS las respuestas

**PASO 2**: Si alguna respuesta no esta clara o hay contradicciones:
- Preguntar de nuevo especificamente
- NO asumir respuestas
- NO inventar funcionalidades
- Clarificar cualquier ambiguedad

**PASO 3**: Crear ROADMAP.md con toda la informacion
- Documentar TODAS las decisiones tomadas
- Explicar el POR QUE de cada eleccion tecnologica
- Estructurar modulos basados en las funcionalidades

**PASO 4**: Crear ESTADO_PROYECTO.md inicial

**PASO 5**: MOSTRAR resumen al usuario y pedir confirmacion

```
═══════════════════════════════════════════════════════════════
📋 RESUMEN DEL PROYECTO
═══════════════════════════════════════════════════════════════

He creado los documentos del proyecto basandome en tus respuestas:

📄 ROADMAP.md contiene:
   ✅ Vision y descripcion del proyecto
   ✅ Stack tecnologico completo (Frontend, Backend, DB)
   ✅ Modulos y funcionalidades organizados por prioridad
   ✅ Fases de desarrollo (MVP → Features → Optimización)
   ✅ Integraciones externas configuradas
   ✅ Variables de entorno necesarias

📊 ESTADO_PROYECTO.md contiene:
   ✅ Estructura para trackear progreso
   ✅ Checklist de tareas por modulo
   ✅ Espacio para documentar cambios

═══════════════════════════════════════════════════════════════

Por favor revisa ambos documentos.
¿Esta todo correcto? ¿Quieres modificar, añadir o quitar algo?

Solo empezare a programar cuando me confirmes que el plan es correcto.
```

**PASO 6**: Hacer los ajustes que el usuario pida

**PASO 7**: Solo despues de confirmacion EXPLICITA ("si", "ok", "dale", etc.),
           empezar a programar siguiendo el ROADMAP

---

### 11.5 Proceso Obligatorio DURANTE el Desarrollo

#### Al INICIAR cada sesion de trabajo:
1. Leer ESTADO_PROYECTO.md para recuperar contexto
2. Leer ROADMAP.md si hay dudas sobre la arquitectura
3. Continuar desde el punto exacto documentado

#### DURANTE el desarrollo:
1. Actualizar ESTADO_PROYECTO.md despues de cada tarea completada
2. Documentar INMEDIATAMENTE:
   - Nuevos modelos y sus campos
   - Nuevas funciones importantes
   - Endpoints creados
   - Decisiones de arquitectura

#### Al TERMINAR cada sesion:
1. Actualizar "Ultimo punto de trabajo" con detalle exacto
2. Documentar archivos modificados
3. Anotar cualquier bloqueador o pendiente critico

---

### 11.6 Por Que Esto Es OBLIGATORIO

Sin estos documentos:
- Claude pierde contexto entre sesiones
- Se duplica codigo por no saber que ya existe
- Se usan nombres inconsistentes para funciones/campos
- Se olvidan decisiones de arquitectura
- El proyecto se vuelve inmantenible

Con estos documentos:
- Cualquier sesion nueva puede continuar exactamente donde quedo
- No hay que buscar en el codigo para saber que existe
- Los nombres son consistentes
- Las decisiones estan documentadas y justificadas
- El proyecto escala de forma ordenada

---

### 11.7 Ejemplo Real: Proyecto MedicalHub

```markdown
# ROADMAP - MedicalHub

## 1. VISION GENERAL
Plataforma de preparacion para oposiciones sanitarias (MIR, EIR, etc)
con sistema de tests adaptativos de 4 a 8 respuestas.

## 2. MODULOS

### MODULO 1: Autenticacion
- Login/Register
- JWT con refresh tokens
- Sistema de roles (free/premium)

### MODULO 2: Sistema de Tests
- Generacion automatica de tests
- Dificultad progresiva (4-8 respuestas)
- Modo "Aprobado" con respuestas trampa

### MODULO 3: Dashboard Usuario
- Historial de examenes
- Estadisticas de rendimiento
- Analisis de errores

### MODULO 4: Sistema de Suscripcion
- Plan Free vs Premium
- Integracion Stripe
- Sistema de referidos (3 refs = 1 mes gratis)

### MODULO 5: Admin Panel
- Gestion de preguntas
- Gestion de usuarios
- Metricas del sistema
````

---

> **RECORDATORIO FINAL**:
> Claude NO debe empezar a programar hasta tener ROADMAP.md y
> ESTADO_PROYECTO.md creados y confirmados por el usuario.
> Esto NO es opcional.

---

## INFORMACION DEL DOCUMENTO

| Campo | Valor |
|-------|-------|
| **Documento** | CLAUDE_CODE_GUIA_DESARROLLO.md |
| **Version** | 1.0 |
| **Fecha de creacion** | Octubre 2025 |
| **Ultima actualizacion** | Octubre 2025 |
| **Autor** | Desarrollo interno |

---

*Fin del documento*
