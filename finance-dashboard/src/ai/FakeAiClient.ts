import type { AiClient, AiReply, RewriteRequest } from './AiClient';

/** A stand-in AI for tests. It answers with whatever the test gives it, and records requests. */
export class FakeAiClient implements AiClient {
  readonly requests: RewriteRequest[] = [];
  private readonly answer: (request: RewriteRequest) => AiReply | Promise<AiReply>;

  constructor(answer: (request: RewriteRequest) => AiReply | Promise<AiReply>) {
    this.answer = answer;
  }

  rewriteDraft(request: RewriteRequest): Promise<AiReply> {
    this.requests.push(request);
    return Promise.resolve(this.answer(request));
  }
}
