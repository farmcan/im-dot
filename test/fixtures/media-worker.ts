import accountWorker, { TestAccount } from './worker';

export { TestAccount };

export default {
  async fetch(request: Request, env: { ACCOUNTS: DurableObjectNamespace<TestAccount> }) {
    const path = new URL(request.url).pathname;
    if (path !== '/read-media' && path !== '/reply-media') return accountWorker.fetch(request, env);
    const account = env.ACCOUNTS.getByName('test');
    const { messageId, index } = await request.json() as { messageId: string; index: number };
    try {
      return Response.json(path === '/read-media'
        ? await account.readMedia(messageId, index)
        : await account.replyMedia(messageId, index));
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : 'failed' }, { status: 409 });
    }
  },
};
