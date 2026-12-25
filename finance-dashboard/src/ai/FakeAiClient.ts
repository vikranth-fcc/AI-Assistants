import type { AiClient, AiReply, AskRequest, RewriteRequest } from './AiClient';

type Answer<T> = (request: T, signal?: AbortSignal) => AiReply | Promise<AiReply>;

const failed = (): AiReply => ({ status: 'failed' });

/** A stand-in AI for tests. It answers with whatever the test gives it, and records requests. */
export class FakeAiClient implements AiClient {
  readonly requests: RewriteRequest[] = [];
  readonly questions: AskRequest[] = [];
  private readonly answer: Answer<RewriteRequest>;
  private readonly answerQuestion: Answer<AskRequest>;

  constructor(
    answer: Answer<RewriteRequest> = failed,
    answerQuestion: Answer<AskRequest> = failed,
  ) {
    this.answer = answer;
    this.answerQuestion = answerQuestion;
  }

  rewriteDraft(request: RewriteRequest): Promise<AiReply> {
    this.requests.push(request);
    return Promise.resolve(this.answer(request));
  }

  ask(request: AskRequest, signal: AbortSignal): Promise<AiReply> {
    this.questions.push(request);
    return Promise.resolve(this.answerQuestion(request, signal));
  }
}
