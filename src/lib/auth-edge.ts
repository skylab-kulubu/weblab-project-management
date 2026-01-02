import { jwtVerify } from 'jose';

export async function verifyTokenEdge(token: string) {
    try {
        const secret = new TextEncoder().encode(
            process.env.JWT_SECRET || 'super-secret-jwt-key-default'
        );
        const { payload } = await jwtVerify(token, secret);
        return payload;
    } catch (error) {
        return null;
    }
}
