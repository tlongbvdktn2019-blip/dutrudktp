import "next-auth";
import { Role } from "@prisma/client";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            email: string;
            emailVerified?: Date | null;
            username: string;
            role: Role;
            unitId: string | null;
            unitName?: string;
        };
    }

    interface User {
        id: string;
        email: string;
        emailVerified?: Date | null;
        username: string;
        role: Role;
        unitId: string | null;
        unitName?: string;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        username: string;
        role: Role;
        unitId: string | null;
        unitName?: string;
    }
}
