import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { CoreApiError, coreGet, type CustomerResponse, type SaleResponse } from "../clients/coreApi";

type WorkspaceParams = {
  id: string;
};

export async function registerSalesWorkspaceRoutes(app: FastifyInstance): Promise<void> {
  app.get(
    "/api/v1/sales/:id/workspace",
    async (
      request: FastifyRequest<{ Params: WorkspaceParams }>,
      reply: FastifyReply,
    ) => {
      const { id } = request.params;

      try {
        const sale = await coreGet<SaleResponse>(`/api/v1/sales/${id}`);
        const customer = await coreGet<CustomerResponse>(`/api/v1/customers/${sale.customerId}`);

        return {
          sale,
          customer: {
            id: customer.id,
            name: customer.name,
          },
        };
      } catch (error) {
        if (error instanceof CoreApiError) {
          return reply.status(error.status).send({
            message: error.message,
            path: request.url,
          });
        }
        request.log.error({ err: error }, "Failed to build sale workspace");
        return reply.status(502).send({ message: "Core API is unavailable" });
      }
    },
  );
}