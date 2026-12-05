import { execute } from './client';
import {
    isAccessTokenResponse,
    isBookingsResponse,
    isCatalogResponse,
    isFavoritesResponse,
    isOwnerGymsResponse,
    isProfileResponse,
} from './response-validation';
import type { Booking, Catalog, OwnerGym, Profile } from '@/data/models';

import type { LoginCredentials, SignupDetails } from '@daghit/typings';
export type { LoginCredentials, SignupDetails } from '@daghit/typings';

export const signIn = (credentials: LoginCredentials) => {
    return execute<{ accessToken: string }>('/auth/login', {
        method: 'POST',
        body: credentials,
        validate: isAccessTokenResponse,
    });
}

export const signUp = (details: SignupDetails) => {
    return execute<{ accessToken: string }>('/auth/signup', {
        method: 'POST',
        body: details,
        validate: isAccessTokenResponse,
    });
}

export const getDiscovery = () => {
    return execute<Catalog>('/discovery', {
        validate: isCatalogResponse,
    });
}

export const getMyProfile = (userId: string) => {
    return execute<Profile>(`/users/${encodeURIComponent(userId)}`, {
        authenticated: true,
        validate: isProfileResponse,
    });
}

export const getMyBookings = (userId: string) => {
    return execute<Record<'upcoming' | 'previous' | 'canceled', Booking[]>>(
        `/users/${encodeURIComponent(userId)}/bookings`,
        {
            authenticated: true,
            validate: isBookingsResponse,
        },
    );
}

export const getMyFavorites = (userId: string) => {
    return execute<string[]>(`/users/${encodeURIComponent(userId)}/favorites`, {
        authenticated: true,
        validate: isFavoritesResponse,
    });
}

export const saveFavorite = (userId: string, gymId: string) => {
    // The gym ID is the resource path, so this PUT intentionally has no body.
    return execute<string[]>(`/users/${encodeURIComponent(userId)}/favorites/${encodeURIComponent(gymId)}`, {
        method: 'PUT',
        authenticated: true,
        validate: isFavoritesResponse,
    });
}

export const removeFavorite = (userId: string, gymId: string) => {
    return execute<string[]>(`/users/${encodeURIComponent(userId)}/favorites/${encodeURIComponent(gymId)}`, {
        method: 'DELETE',
        authenticated: true,
        validate: isFavoritesResponse,
    });
}

export const getOwnerGyms = (userId: string) => {
    return execute<OwnerGym[]>(`/users/${encodeURIComponent(userId)}/owner/gyms`, {
        authenticated: true,
        validate: data => isOwnerGymsResponse(data, false),
    });
}

export const createOwnerGym = (userId: string, gym: Omit<OwnerGym, 'id'>) => {
    return execute<OwnerGym>(`/users/${encodeURIComponent(userId)}/owner/gyms`, {
        method: 'POST',
        body: gym,
        authenticated: true,
        validate: data => isOwnerGymsResponse(data, true),
    });
}
