import { create } from "zustand";

const isMobile = () => window.innerWidth < 600;

export const useToggleStore = create((set) => ({
  leftSidebarOpened: !isMobile(),
  openLeftSidebar: () => set({ leftSidebarOpened: true }),
  closeLeftSidebar: () => set({ leftSidebarOpened: false }),

  adminSidebarOpened: !isMobile(),
  openAdminSidebar: () => set({ adminSidebarOpened: true }),
  closeAdminSidebar: () => set({ adminSidebarOpened: false }),

  teacherSidebarOpened: !isMobile(),
  openTeacherSidebar: () => set({ teacherSidebarOpened: true }),
  closeTeacherSidebar: () => set({ teacherSidebarOpened: false }),

  studentSidebarOpened: !isMobile(),
  openStudentSidebar: () => set({ studentSidebarOpened: true }),
  closeStudentSidebar: () => set({ studentSidebarOpened: false }),
}));
