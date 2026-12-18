import { ITokenService } from "@/modules/users/domain/ports/ItokenService";
import { IUserRepository } from "@/modules/users/domain/repositories/user/IUserRepository";
import { InvalidtokenError } from "@/modules/users/domain/exceptions/user/invalidToken";

export class RefreshTokenUseCase {
  constructor(
    private readonly tokenService: ITokenService,
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(refreshToken: string): Promise<{ accessToken: string }> {
    const payload = this.tokenService.verifyRefreshToken(refreshToken);

    // Se vuelve a leer el usuario para reflejar cambios posteriores al login,
    // por ejemplo la empresa asignada al registrar una compañía.
    const user = await this.userRepository.findById(payload.id);
    if (!user) {
      throw new InvalidtokenError();
    }

    const currentPayload = {
      id: user.id,
      email: user.email,
      role_id: user.role_id,
      role_name: user.role_name,
      company_id: user.company_id,
      branch_id: user.branch_id,
    };

    return {
      accessToken: this.tokenService.generateAccessToken(currentPayload),
    };
  }
}
