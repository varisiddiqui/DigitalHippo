"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthCredentialsValidator = void 0;
const v3_1 = __importDefault(require("zod/v3"));
exports.AuthCredentialsValidator = v3_1.default.object({
    email: v3_1.default.string().email(),
    password: v3_1.default
        .string()
        .min(8, {
        message: 'Password must be at least 8 characters long.',
    }),
});
