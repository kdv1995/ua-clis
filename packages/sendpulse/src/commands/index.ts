import { BalanceCommand } from './balance.command';
import { AddressBooksCommand } from './addressbooks.command';
import { SmsSendCommand } from './sms-send.command';
import { CallCommand } from './call.command';
import {
  EmailSendersCommand,
  EmailTemplatesCommand,
  EmailCampaignsCommand,
  EmailCampaignCommand,
  EmailBlacklistCommand,
  AddressBookEmailsCommand,
  AddressBookCreateCommand,
  AddressBookAddEmailsCommand,
  EmailCampaignCreateCommand,
  EmailBlacklistAddCommand,
} from './email.command';
import {
  SmtpEmailsCommand,
  SmtpBouncesCommand,
  SmtpUnsubscribesCommand,
  SmtpSendersCommand,
  SmtpIpsCommand,
  SmtpSendCommand,
} from './smtp.command';
import {
  SmsCampaignsCommand,
  SmsCampaignCommand,
  SmsSendersCommand,
  SmsBlacklistCommand,
} from './sms.command';
import {
  ViberCampaignsCommand,
  ViberCampaignCommand,
  ViberSendersCommand,
  PushWebsitesCommand,
  PushCampaignsCommand,
  PushCampaignCommand,
} from './viber-push.command';
import {
  CrmPipelinesCommand,
  CrmUsersCommand,
  CrmDealsCommand,
  CrmDealCommand,
  CrmDealCreateCommand,
  CrmContactsCommand,
  CrmContactCommand,
  CrmContactCreateCommand,
  CrmTasksCommand,
  CrmProductsCommand,
} from './crm.command';
import {
  EduSchoolsCommand,
  EduCoursesCommand,
  EduCourseTariffsCommand,
  EduGroupsCommand,
  EduTagsCommand,
  EduStudentsCommand,
} from './edu.command';
import {
  ChatbotAccountCommand,
  ChatbotBotsCommand,
  ChatbotDialogsCommand,
  ChatbotFlowsCommand,
  ChatbotSendCommand,
  ChatbotFlowRunCommand,
} from './chatbot.command';
import {
  A360FlowsCommand,
  A360FlowCommand,
  VerifierListsCommand,
  VerifierEmailCommand,
  PopupsProjectsCommand,
} from './extras.command';

export const commands = [
  // Account / Email
  BalanceCommand,
  AddressBooksCommand,
  AddressBookCreateCommand,
  AddressBookEmailsCommand,
  AddressBookAddEmailsCommand,
  EmailSendersCommand,
  EmailTemplatesCommand,
  EmailCampaignsCommand,
  EmailCampaignCommand,
  EmailCampaignCreateCommand,
  EmailBlacklistCommand,
  EmailBlacklistAddCommand,
  // SMTP
  SmtpEmailsCommand,
  SmtpBouncesCommand,
  SmtpUnsubscribesCommand,
  SmtpSendersCommand,
  SmtpIpsCommand,
  SmtpSendCommand,
  // SMS
  SmsSendCommand,
  SmsCampaignsCommand,
  SmsCampaignCommand,
  SmsSendersCommand,
  SmsBlacklistCommand,
  // Viber
  ViberCampaignsCommand,
  ViberCampaignCommand,
  ViberSendersCommand,
  // Web Push
  PushWebsitesCommand,
  PushCampaignsCommand,
  PushCampaignCommand,
  // CRM
  CrmPipelinesCommand,
  CrmUsersCommand,
  CrmDealsCommand,
  CrmDealCommand,
  CrmDealCreateCommand,
  CrmContactsCommand,
  CrmContactCommand,
  CrmContactCreateCommand,
  CrmTasksCommand,
  CrmProductsCommand,
  // Courses (EDU)
  EduSchoolsCommand,
  EduCoursesCommand,
  EduCourseTariffsCommand,
  EduGroupsCommand,
  EduTagsCommand,
  EduStudentsCommand,
  // Chatbots
  ChatbotAccountCommand,
  ChatbotBotsCommand,
  ChatbotDialogsCommand,
  ChatbotFlowsCommand,
  ChatbotSendCommand,
  ChatbotFlowRunCommand,
  // Automation 360 / Verifier / Pop-ups
  A360FlowsCommand,
  A360FlowCommand,
  VerifierListsCommand,
  VerifierEmailCommand,
  PopupsProjectsCommand,
  // Generic escape hatch
  CallCommand,
];
