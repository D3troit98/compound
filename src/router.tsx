import { createBrowserRouter } from "react-router-dom"

import { AppShell } from "@/components/app/app-shell"
import HomePage from "@/pages/home"
import CalculatorPage from "@/pages/calculator"
import ComparePage from "@/pages/compare"
import ProjectionsPage from "@/pages/projections"
import GoalsPage from "@/pages/goals"
import LibraryPage from "@/pages/library"

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "calculator", element: <CalculatorPage /> },
      { path: "compare", element: <ComparePage /> },
      { path: "projections", element: <ProjectionsPage /> },
      { path: "goals", element: <GoalsPage /> },
      { path: "library", element: <LibraryPage /> },
    ],
  },
])
