import type { RouterContext } from '@koa/router';
import type { State } from '../auth.js';
import { createOwnerService } from '../services/owner.js';
import { gymInput } from '../validation/gyms.js';

export const createOwnerController = () => {
    
    const service = createOwnerService();

    const getGyms = async (ctx: RouterContext<State>) => {
        ctx.body = await service.getGyms(ctx.params.userId);
    };
    
    const createGym = async (ctx: RouterContext<State>) => {
        ctx.body = await service.createGym(ctx.params.userId, gymInput.parse(ctx.request.body));
        ctx.status = 201;
    };
    
    return { getGyms, createGym };
};
