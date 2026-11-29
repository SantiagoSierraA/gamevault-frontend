import { httpRequest } from "@/lib/http";
import { normalizeEmail } from "@/lib/validators";
import type { AuthService } from "@/services/auth/auth.service";
import type {
  LoginResponseDto,
  MessageResponseDto,
  RegisterRequestDto,
  User,
  UserReadDto,
  VerifyRequestDto,
} from "@/types/auth";

/** Convierte el DTO del backend al modelo de la interfaz. */
export function mapUser(dto: UserReadDto): User {
  return {
    id: dto.id,
    email: dto.email,
    fullName: dto.full_name,
    role: dto.role,
    isVerified: dto.is_verified,
    createdAt: dto.created_at,
  };
}

/** Adaptador api: consume los endpoints /auth/* de FastAPI. */
export const apiAuthService: AuthService = {
  async register(input) {
    const body: RegisterRequestDto = {
      email: normalizeEmail(input.email),
      password: input.password,
      full_name: input.fullName.trim(),
    };
    const { data } = await httpRequest<MessageResponseDto>("/auth/register", {
      method: "POST",
      body,
    });
    return { message: data.message };
  },

  async verify(input) {
    const body: VerifyRequestDto = { email: normalizeEmail(input.email), code: input.code.trim() };
    const { data } = await httpRequest<MessageResponseDto>("/auth/verify", {
      method: "POST",
      body,
    });
    return { message: data.message };
  },

  async resendVerification(email) {
    const { data } = await httpRequest<MessageResponseDto>("/auth/resend-verification", {
      method: "POST",
      body: { email: normalizeEmail(email) },
    });
    return { message: data.message };
  },

  async login(input) {
    const { data } = await httpRequest<LoginResponseDto>("/auth/login", {
      method: "POST",
      body: { email: normalizeEmail(input.email), password: input.password },
    });
    return { accessToken: data.access_token, user: mapUser(data.user) };
  },

  async logout() {
    await httpRequest<MessageResponseDto>("/auth/logout", { method: "POST", auth: "required" });
  },

  async me() {
    const { data } = await httpRequest<UserReadDto>("/auth/me", { auth: "required" });
    return mapUser(data);
  },
};
