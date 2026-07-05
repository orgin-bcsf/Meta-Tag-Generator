import { Router, type IRouter } from "express";
import { CREDIT_PACK } from "../lib/users";
import {
  isLaunchOfferActive,
  LAUNCH_OFFER_ENDS_AT,
  LAUNCH_OFFER_PERCENT_OFF,
} from "../lib/launchOffer";

const router: IRouter = Router();

// Public app config for the frontend: launch-offer countdown state and the
// credit pack definition. No auth — this drives marketing UI shown to everyone.
router.get("/config", (_req, res): void => {
  res.json({
    launchOffer: {
      active: isLaunchOfferActive(),
      endsAt: LAUNCH_OFFER_ENDS_AT,
      percentOff: LAUNCH_OFFER_PERCENT_OFF,
    },
    creditPack: {
      credits: CREDIT_PACK.credits,
      amount: CREDIT_PACK.amount,
    },
  });
});

export default router;
