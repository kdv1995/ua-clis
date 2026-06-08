import { CliError, ConfigError } from '@ua-cli/core';
import { BalanceCommand } from './balance.command';
import { AddressBooksCommand } from './addressbooks.command';
import { SmsSendCommand } from './sms-send.command';
import { CallCommand } from './call.command';
import { CrmPipelinesCommand } from './crm.command';
import { EmailCampaignCreateCommand } from './email.command';
import { SmtpSendCommand } from './smtp.command';
import { ChatbotSendCommand } from './chatbot.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    balance: jest.fn().mockResolvedValue({ balance_currency: 'USD' }),
    addressBooks: jest.fn().mockResolvedValue([]),
    sendSms: jest.fn().mockResolvedValue({ result: true }),
    call: jest.fn().mockResolvedValue({ data: [] }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('read-only commands', () => {
  it('BalanceCommand shows the balance', async () => {
    const { api, out } = mocks();
    await new BalanceCommand(api as never, out as never).run([], {});
    expect(api.balance).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith({ balance_currency: 'USD' }, { raw: undefined });
  });

  it('AddressBooksCommand lists address books', async () => {
    const { api, out } = mocks();
    await new AddressBooksCommand(api as never, out as never).run([], { raw: true });
    expect(api.addressBooks).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith([], { raw: true });
  });
});

describe('SmsSendCommand', () => {
  it('refuses without --confirm (exit code 3) and does not call the API', async () => {
    const { api, out } = mocks();
    const cmd = new SmsSendCommand(api as never, out as never);
    try {
      await cmd.run([], { phone: ['+380501112233'], text: 'hi' });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.sendSms).not.toHaveBeenCalled();
  });

  it('requires at least one --phone', async () => {
    const { api, out } = mocks();
    await expect(
      new SmsSendCommand(api as never, out as never).run([], { text: 'hi', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(api.sendSms).not.toHaveBeenCalled();
  });

  it('requires --text', async () => {
    const { api, out } = mocks();
    await expect(
      new SmsSendCommand(api as never, out as never).run([], {
        phone: ['+380501112233'],
        confirm: true,
      }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('sends the SMS when confirmed, forwarding phones/text/sender', async () => {
    const { api, out } = mocks();
    await new SmsSendCommand(api as never, out as never).run([], {
      phone: ['+380501112233', '+380671234567'],
      text: 'hello',
      sender: 'Brand',
      confirm: true,
    });
    expect(api.sendSms).toHaveBeenCalledWith({
      phones: ['+380501112233', '+380671234567'],
      body: 'hello',
      sender: 'Brand',
    });
    expect(out.print).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards method/path/props', async () => {
    const { api, out } = mocks();
    await new CallCommand(api as never, out as never).run(['post', 'sms/send'], {
      props: '{"a":1}',
    });
    expect(api.call).toHaveBeenCalledWith('POST', 'sms/send', { a: 1 });
  });

  it('defaults props to an empty object when --props is omitted', async () => {
    const { api, out } = mocks();
    await new CallCommand(api as never, out as never).run(['GET', 'balance'], {});
    expect(api.call).toHaveBeenCalledWith('GET', 'balance', {});
  });

  it('rejects an unsupported HTTP method with ConfigError', async () => {
    const { api, out } = mocks();
    await expect(
      new CallCommand(api as never, out as never).run(['FETCH', 'balance'], {}),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    await expect(
      new CallCommand(api as never, out as never).run(['POST', 'sms/send'], { props: '{bad' }),
    ).rejects.toBeInstanceOf(ConfigError);
  });
});

/** Mocks covering the broader, product-prefixed command surface. */
function productMocks() {
  const api = {
    crmPipelines: jest.fn().mockResolvedValue([{ id: 1 }]),
    createEmailCampaign: jest.fn().mockResolvedValue({ id: 9 }),
    smtpSend: jest.fn().mockResolvedValue({ result: true }),
    sendChatbotMessage: jest.fn().mockResolvedValue({ result: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('product read commands', () => {
  it('CrmPipelinesCommand forwards to the service and prints', async () => {
    const { api, out } = productMocks();
    await new CrmPipelinesCommand(api as never, out as never).run([], { raw: true });
    expect(api.crmPipelines).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith([{ id: 1 }], { raw: true });
  });
});

describe('EmailCampaignCreateCommand', () => {
  it('refuses without --confirm (exit code 3) and does not send', async () => {
    const { api, out } = productMocks();
    try {
      await new EmailCampaignCreateCommand(api as never, out as never).run([], {
        senderName: 'N',
        senderEmail: 'e@x.com',
        subject: 'S',
        confirm: false,
      });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.createEmailCampaign).not.toHaveBeenCalled();
  });

  it('requires sender-name, sender-email and subject', async () => {
    const { api, out } = productMocks();
    await expect(
      new EmailCampaignCreateCommand(api as never, out as never).run([], {
        senderName: 'N',
        confirm: true,
      }),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(api.createEmailCampaign).not.toHaveBeenCalled();
  });

  it('forwards the typed params when confirmed', async () => {
    const { api, out } = productMocks();
    await new EmailCampaignCreateCommand(api as never, out as never).run([], {
      senderName: 'N',
      senderEmail: 'e@x.com',
      subject: 'S',
      body: '<b>hi</b>',
      list: '42',
      confirm: true,
    });
    expect(api.createEmailCampaign).toHaveBeenCalledWith({
      senderName: 'N',
      senderEmail: 'e@x.com',
      subject: 'S',
      body: '<b>hi</b>',
      listId: '42',
      name: undefined,
    });
  });
});

describe('SmtpSendCommand', () => {
  it('refuses without --confirm (exit code 3)', async () => {
    const { api, out } = productMocks();
    try {
      await new SmtpSendCommand(api as never, out as never).run([], {
        subject: 'S',
        fromEmail: 'no@reply.com',
        to: ['u@x.com'],
        text: 'hi',
      });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.smtpSend).not.toHaveBeenCalled();
  });

  it('requires a body (--html or --text)', async () => {
    const { api, out } = productMocks();
    await expect(
      new SmtpSendCommand(api as never, out as never).run([], {
        subject: 'S',
        fromEmail: 'no@reply.com',
        to: ['u@x.com'],
        confirm: true,
      }),
    ).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('ChatbotSendCommand', () => {
  it('requires --channel before anything else', async () => {
    const { api, out } = productMocks();
    await expect(
      new ChatbotSendCommand(api as never, out as never).run([], {
        contact: 'c1',
        text: 'hi',
        confirm: true,
      }),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(api.sendChatbotMessage).not.toHaveBeenCalled();
  });

  it('builds a text message object when confirmed', async () => {
    const { api, out } = productMocks();
    await new ChatbotSendCommand(api as never, out as never).run([], {
      channel: 'tg',
      contact: 'c1',
      text: 'hi',
      confirm: true,
    });
    expect(api.sendChatbotMessage).toHaveBeenCalledWith('tg', 'c1', {
      type: 'text',
      text: 'hi',
    });
  });
});
