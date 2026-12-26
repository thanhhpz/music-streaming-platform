import { createParamDecorator, ExecutionContext } from "@nestjs/common";

// @CurrentUser('id') userId: string   hoặc   @CurrentUser() user
export const CurrentUser = createParamDecorator(
    (field: 'id' | 'role' | undefined, ctx: ExecutionContext) => {
        const user = ctx.switchToHttp().getRequest().user;
        return field ? user?.[field] : user;
    }
)