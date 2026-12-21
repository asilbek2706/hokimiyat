import { Navigate, Route, Routes } from "react-router-dom";

import { MiniAppGuard } from "./mini-app-guard";
import { MiniAppLayout } from "../layouts/mini-app-layout";

import { MiniHomePage } from "../pages/home-page";
import { MiniTasksPage } from "../pages/tasks-page";
import { MiniTaskDetailPage } from "../pages/task-detail-page";
import { MiniProfilePage } from "../pages/profile-page";

export default function MiniAppRoutes() {
  return (
    <Routes>
      <Route element={<MiniAppGuard />}>
        <Route element={<MiniAppLayout />}>
          <Route index element={<MiniHomePage />} />

          <Route path="tasks" element={<MiniTasksPage />} />

          <Route path="tasks/:taskId" element={<MiniTaskDetailPage />} />

          <Route path="profile" element={<MiniProfilePage />} />

          <Route path="*" element={<Navigate to="/mini-app" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}
