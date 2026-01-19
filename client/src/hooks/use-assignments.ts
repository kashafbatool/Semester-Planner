import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateAssignmentRequest, type UpdateAssignmentRequest } from "@shared/routes";

export function useAssignments(filters?: { courseId?: number; status?: 'pending' | 'in_progress' | 'completed' }) {
  return useQuery({
    queryKey: [api.assignments.list.path, filters],
    queryFn: async () => {
      let url = api.assignments.list.path;
      if (filters) {
        const params = new URLSearchParams();
        if (filters.courseId) params.append("courseId", filters.courseId.toString());
        if (filters.status) params.append("status", filters.status);
        url += `?${params.toString()}`;
      }
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch assignments");
      return api.assignments.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateAssignmentRequest) => {
      const validated = api.assignments.create.input.parse(data);
      const res = await fetch(api.assignments.create.path, {
        method: api.assignments.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create assignment");
      return api.assignments.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.assignments.list.path] });
    },
  });
}

export function useUpdateAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdateAssignmentRequest) => {
      const validated = api.assignments.update.input.parse(updates);
      const url = buildUrl(api.assignments.update.path, { id });
      const res = await fetch(url, {
        method: api.assignments.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update assignment");
      return api.assignments.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.assignments.list.path] });
    },
  });
}

export function useDeleteAssignment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.assignments.delete.path, { id });
      const res = await fetch(url, {
        method: api.assignments.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete assignment");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.assignments.list.path] });
    },
  });
}
