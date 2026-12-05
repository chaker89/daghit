import type { RouterContext } from '@koa/router';
import type { State } from '../auth.js';
import { createMemberService } from '../services/member.js';

export const createMemberController = () => {
    const service = createMemberService();
  
    const getProfile = async (ctx: RouterContext<State>) => {
        const profile = await service.getProfile(ctx.params.userId);
        if (!profile) {
            return ctx.throw(404, 'User not found');
        }
        ctx.body = profile;
    };

    const getBookings = async (ctx: RouterContext<State>) => {
        ctx.body = await service.getBookings(ctx.params.userId);
    };

    const getFavorites = async (ctx: RouterContext<State>) => {
        ctx.body = await service.getFavorites(ctx.params.userId);
    };

    const saveFavorite = async (ctx: RouterContext<State>) => {

        const result = await service.saveFavorite(ctx.params.userId, ctx.params.gymId);

        if (!result) {
            return ctx.throw(404, 'Gym unavailable');
        }

        ctx.body = result;
    };

    const removeFavorite = async (ctx: RouterContext<State>) => {
        ctx.body = await service.removeFavorite(ctx.params.userId, ctx.params.gymId);
    };
  
    return { getProfile, getBookings, getFavorites, saveFavorite, removeFavorite };
};
