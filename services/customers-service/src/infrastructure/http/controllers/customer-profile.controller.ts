import type { NextFunction, Request, Response } from "express";
import type { GetCustomerProfileUseCase } from "../../../application/use-cases/get-customer-profile.use-case";
import { UnauthorizedError } from "../../../domain/errors/domain-errors";

export class CustomerProfileController {
  constructor(private readonly getCustomerProfileUseCase: GetCustomerProfileUseCase) {}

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
}
