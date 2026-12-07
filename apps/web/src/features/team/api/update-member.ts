/**
 * @file apps/web/src/features/team/api/update-member.ts
 * @description TanStack Mutation hook for updating a team member's role, allowedApps, or active status.
 * @module @devlab/portal-web/features/team/api/update-member
 */

import { useMutation, useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import { api, type UpdateUserPayload, type UserMember } from "@/lib/api-client";
import { teamMembersQueryKey } from "./get-team-members";

export interface UpdateMemberVariables {
  /** Target user ID */
  id: string;
  /** Partial user update fields */
  payload: UpdateUserPayload;
}

/**
 * Mutation hook for updating member RBAC role, app entitlements, and activation status.
 */
export function useUpdateMemberMutation(): UseMutationResult<
  UserMember,
  Error,
  UpdateMemberVariables
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateMemberVariables) => api.updateUser(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: teamMembersQueryKey() });
    },
  });
}

export { useUpdateMemberMutation as useUpdateMember };
