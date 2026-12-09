import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";
import { API_ENDPOINTS } from "../endpoints";

export const useNotifications = () =>
  useQuery({
    queryKey: ["notifications"],
    queryFn: async () =>
      ((await axiosInstance.get(API_ENDPOINTS.notifications.list)).data?.data || []).map((n) => ({
        ...n,
        id: String(n._id),
        type: n.notiType,
      })),
  });

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => (await axiosInstance.patch(API_ENDPOINTS.notifications.readAll)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
};
