/* eslint-disable react-refresh/only-export-components */
import { lazy } from "react";
import { Route } from "react-router-dom";

const Care = lazy(() => import("../../pages/Care/Care"));
const Disinfection = lazy(
  () => import("../../pages/Disinfection/Disinfection"),
);
// Додано: маршрути сторінок дезінсекції та дератизації
const Disinsection = lazy(
  () => import("../../pages/Disinsection/Disinsection"),
);
const Deratization = lazy(
  () => import("../../pages/Deratization/Deratization"),
);
const Biosecurity = lazy(() => import("../../pages/Biosecurity/Biosecurity"));
const Grooming = lazy(() => import("../../pages/Grooming/Grooming"));
const RabbitBehaviorProblems = lazy(
  () => import("../../pages/RabbitBehaviorProblems/RabbitBehaviorProblems"),
);
const SeasonalMolting = lazy(
  () => import("../../pages/SeasonalMolting/SeasonalMolting"),
);
const GroupHousing = lazy(
  () => import("../../pages/GroupHousing/GroupHousing"),
);
const Predators = lazy(() => import("../../pages/Predators/Predators"));

/**
 * Догляд: чистота, гігієна, поведінкові проблеми.
 */
export const careRoutes = (
  <>
    {/* 5. ДОГЛЯД */}
    <Route path="/care" element={<Care />} />
    <Route path="/disinfection" element={<Disinfection />} />
    {/* Додано: маршрути сторінок дезінсекції та дератизації */}
    <Route path="/disinsection" element={<Disinsection />} />
    <Route path="/deratization" element={<Deratization />} />
    <Route path="/biosecurity" element={<Biosecurity />} />
    <Route path="/grooming" element={<Grooming />} />
    <Route
      path="/rabbit-behavior-problems"
      element={<RabbitBehaviorProblems />}
    />
    <Route path="/seasonal-molting" element={<SeasonalMolting />} />
    <Route path="/group-housing" element={<GroupHousing />} />
    <Route path="/predators" element={<Predators />} />
  </>
);
