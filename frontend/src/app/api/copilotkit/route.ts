import {
    ExperimentalEmptyAdapter,
    copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";
import { CopilotRuntime, LangGraphAgent } from "@copilotkit/runtime";
import { NextRequest, NextResponse } from 'next/server';

const runtime = new CopilotRuntime({
    agents: {
        'sample_agent': new LangGraphAgent({
            deploymentUrl: process.env.DING_BACKEND_URL || 'http://127.0.0.1:2024',
            graphId: 'agent',
        }),
    },
});

const serviceAdapter = new ExperimentalEmptyAdapter();


export const POST = async (req: NextRequest) => {
    const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
        runtime,
        serviceAdapter,
        endpoint: "/api/copilotkit",
        logLevel: "debug",
    });

    return handleRequest(req);
};
export const GET = async (
  req: NextRequest,
  { params }: { params: { id: string } }
) => {
  const { id: resourceId } = params;
  const backendApiUrl = process.env.DING_BACKEND_URL || 'http://127.0.0.1:2024';
  const targetUrl = `${backendApiUrl}/api/resource/${resourceId}`;

  console.log(`Forwarding request for resource [${resourceId}] to [${targetUrl}]`);

  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      headers: req.headers,
    });

    if (!response.ok) {
      let body: any = { message: response.statusText || 'Backend error' };
      try {
        const ct = response.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          body = await response.json();
          if (!body.message && body.error) body.message = body.error;
        } else {
          const text = await response.text();
          if (text) body = { message: text };
        }
      } catch {
        // keep default
      }

      return NextResponse.json(body, {
        status: response.status,
        statusText: response.statusText,
        headers: {
          'x-backend-url': targetUrl,
        },
      });
    }

    return new NextResponse(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  } catch (error) {
    console.error(`Error proxying request to ${targetUrl}:`, error);
    return NextResponse.json(
      { message: 'Error connecting to the backend service.' },
      { status: 500 }
    );
  }
};
