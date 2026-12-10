import { baseApp, finishApp, listen } from "@mapromet/platform";
const app = baseApp("orders-service");
// Preparación T3T1-53; la lógica de negocio corresponde al responsable del servicio.
finishApp(app);
listen(app, Number(process.env.PORT ?? 3004));
