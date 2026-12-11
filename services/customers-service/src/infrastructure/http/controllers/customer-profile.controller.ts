import type { NextFunction, Request, Response } from "express";
import type { GetCustomerProfileUseCase } from "../../../application/use-cases/get-customer-profile.use-case";
import type { UpdateCustomerProfileUseCase } from "../../../application/use-cases/update-customer-profile.use-case";
import { InvalidBodyError, UnauthorizedError } from "../../../domain/errors/domain-errors";

export class CustomerProfileController {
  constructor(
    private readonly getCustomerProfileUseCase: GetCustomerProfileUseCase,
    private readonly updateCustomerProfileUseCase: UpdateCustomerProfileUseCase
  ) {}

  /**
   * GET /customers/me — QRY-CLI-01 (GetCustomerProfile)
   * Identity is read exclusively from `req.auth.userId`, never from query/params/body.
   */
  getOwnProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.auth) {
        throw new UnauthorizedError();
      }

      const profile = await this.getCustomerProfileUseCase.execute(req.auth.userId);
      res.status(200).json({ data: profile });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /customers/me — ACT-CLI-01 (UpdateCustomerProfile / T3T1-146)
   * Updates only permitted contact fields of the authenticated customer's own profile.
   */
  updateOwnProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.auth) {
        throw new UnauthorizedError();
      }

      if (typeof req.body !== "object" || req.body === null || Array.isArray(req.body)) {
        throw new InvalidBodyError("El cuerpo de la solicitud debe ser un objeto JSON");
      }

      const profile = await this.updateCustomerProfileUseCase.execute(req.auth.userId, req.body);
      res.status(200).json({ data: profile });
    } catch (error) {
      next(error);
    }
  };
}
