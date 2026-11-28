"use client";

import { useAuth } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";

import { useApiToken } from "@/hooks/use-api-token";
import {
	ApiError,
	getActionItems,
	getMeetingNotes,
	getMeetings,
} from "@/lib/api";
import { useUserStore } from "@/stores/user-store";

function retryList(failureCount: number, err: unknown) {
	if (
		err instanceof ApiError &&
		err.code === "USER_NOT_SYNCED" &&
		failureCount < 6
	) {
		return true;
	}
	return failureCount < 1;
}

function useSignedInQueryEnabled() {
	const { isLoaded, isSignedIn } = useAuth();
	const { dbUser } = useUserStore();
	return {
		userId: dbUser?.id ?? "pending",
		enabled: isLoaded && isSignedIn,
	};
}

export function useMeetingsQuery() {
	const getToken = useApiToken();
	const { userId, enabled } = useSignedInQueryEnabled();

	return useQuery({
		queryKey: ["meetings", userId],
		queryFn: async () => {
			const token = await getToken();
			return getMeetings(token);
		},
		enabled,
		retry: retryList,
		retryDelay: (attempt) => Math.min(500 * attempt, 1500),
		staleTime: 60_000,
	});
}

export function useNotesQuery() {
	const getToken = useApiToken();
	const { userId, enabled } = useSignedInQueryEnabled();

	return useQuery({
		queryKey: ["notes", userId],
		queryFn: async () => {
			const token = await getToken();
			return getMeetingNotes(token);
		},
		enabled,
		retry: retryList,
		retryDelay: (attempt) => Math.min(500 * attempt, 1500),
		staleTime: 60_000,
	});
}

export function useActionItemsQuery() {
	const getToken = useApiToken();
	const { userId, enabled } = useSignedInQueryEnabled();

	return useQuery({
		queryKey: ["action-items", userId],
		queryFn: async () => {
			const token = await getToken();
			return getActionItems(token);
		},
		enabled,
		retry: retryList,
		retryDelay: (attempt) => Math.min(500 * attempt, 1500),
		staleTime: 60_000,
	});
}
