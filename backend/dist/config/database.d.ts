/**
 * Database Configuration
 * MongoDB connection with connection pooling and retry logic
 */
import mongoose from 'mongoose';
export declare function connectDB(): Promise<typeof mongoose>;
export declare function disconnectDB(): Promise<void>;
export default connectDB;
//# sourceMappingURL=database.d.ts.map