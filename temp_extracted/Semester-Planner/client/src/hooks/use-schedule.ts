import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateScheduleItemRequest, type UpdateScheduleItemRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useScheduleItems(courseId?: number) {
  return useQuery({
    queryKey: [api.schedule.list.path, courseId],
    queryFn: async () => {
      let url = api.schedule.list.path;
      if (courseId) {
        url += `?courseId=${courseId}`;
      }
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch schedule");
      return api.schedule.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateScheduleItem() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateScheduleItemRequest) => {
      const res = await fetch(api.schedule.create.path, {
        method: api.schedule.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create schedule item");
      return api.schedule.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.schedule.list.path] });
      toast({ title: "Success", description: "Schedule item created" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}

export function useUpdateScheduleItem() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & UpdateScheduleItemRequest) => {
      const url = buildUrl(api.schedule.update.path, { id });
      const res = await fetch(url, {
        method: api.schedule.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update schedule item");
      return api.schedule.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.schedule.list.path] });
      toast({ title: "Success", description: "Schedule item updated" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}

export function useDeleteScheduleItem() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.schedule.delete.path, { id });
      const res = await fetch(url, { method: api.schedule.delete.method, credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete schedule item");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.schedule.list.path] });
      toast({ title: "Success", description: "Schedule item deleted" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}
