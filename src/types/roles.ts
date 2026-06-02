export type Role = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  _count: {
    UserRole: number;
  };
};

export type RolesPageProps = {
  searchParams?: {
    status?: string;
    error?: string;
    form?: string;
    roleId?: string;
  };
};

export type EditRoleFormProps = {
  role: {
    id: string;
    name: string;
    description: string | null;
    status: string;
    _count: {
      UserRole: number;
    };
  };
  shouldOpenOnLoad?: boolean;
};

export type CreateRoleFormProps = {
  status?: string;
  shouldOpenOnLoad?: boolean;
};

export type RolesFeedbackToastProps = {
  successMessage?: string | null;
  errorMessage?: string | null;
  feedbackKey?: string;
};
