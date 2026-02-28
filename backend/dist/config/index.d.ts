/**
 * Application Configuration
 * Centralized configuration management with environment validation
 */
interface Config {
    env: string;
    port: number;
    mongoUri: string;
    jwtSecret: string;
    jwtExpiresIn: string;
    frontendUrl: string;
    corsOrigins: string[];
}
export declare const config: Config;
export declare const isDev: boolean;
export declare const isProd: boolean;
export declare const isTest: boolean;
export default config;
//# sourceMappingURL=index.d.ts.map