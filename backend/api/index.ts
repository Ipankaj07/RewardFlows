/**
 * Vercel Serverless Entry Point
 * Exports the Express app as a handler — no app.listen() for serverless.
 */

import { createApp } from '../src/app';

export default createApp();
