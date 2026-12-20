# nova-cs
Customer Support workspace for live chat, contact form requests, support email, agent queue and routing, response analytics, and chat widget settings

## What it is for
Support agents of a customer tenant use it all day to answer the customers of that tenant: live chat from the website widget, contact form requests, and support email in one queue. Managers see response times and workload and set up routing, business hours and the chat widget.

## Scope
**Owns:** conversation queue (accept, transfer, reply), contact form requests, support mailbox, routing and business hours, chat widget settings, response analytics. Later: tickets and canned answers.
**Does not own:** marketing email or campaigns, website content (`nova-wcm`), team and role administration (`nova-account`), the chat engine itself (chat service).

## Place in NovaCore
Product app. Intended backend: the chat service (and a mail path to be decided). Visitors reach it through the chat widget embedded in `nova-landing` or in a customer site.
Status: Mockup.
