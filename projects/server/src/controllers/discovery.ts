import type { RouterContext } from '@koa/router';
import type { State } from '../auth.js';
import { createDiscoveryService } from '../services/discovery.js';

export const createDiscoveryController = () => {
    const service = createDiscoveryService();
    const getCatalog = async (ctx: RouterContext<State>) => {
        ctx.body = await service.getCatalog();
    };
    return { getCatalog };
};
