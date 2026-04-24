import z from "zod/v3"

// For sign-up
export const AuthCredentialsValidator = z.object({
    email: z.string().email(),
    password: z
        .string()
        .min(8, {
            message: 'Password must be at least 8 characters long.',
        }),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
})

export type TAuthCredentialsValidator = z.infer<typeof AuthCredentialsValidator>

// For sign-in ✅ Add this
export const SignInCredentialsValidator = z.object({
    email: z.string().email(),
    password: z.string().min(8, {
        message: 'Password must be at least 8 characters long.',
    }),
})

export type TSignInCredentialsValidator = z.infer<typeof SignInCredentialsValidator>