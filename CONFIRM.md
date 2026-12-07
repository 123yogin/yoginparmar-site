# Things to confirm for the portfolio site

Yogin, the case study notes had gaps marked "[confirm]". The site does NOT show any of these yet.
Where a fact was missing, the page just leaves it out. Answer any you can (a word or a number is enough),
and the page can be updated with the real detail. Leave blank anything you would rather keep private.

48 gaps from the case studies, plus 8 extra checks at the end.

## Case study 1: Vet clinic platform (on site as "A clinic platform that costs nothing to host")

1. How long did the whole project take, from start to live? (for example "8 weeks")
2. After code is merged, how many minutes until the new version is live? (notes guessed "2 to 5 minutes")
3. How many doctors use the platform?
4. How many pet owners use the owner portal?
5. Would the clinic give a short quote (one or two sentences) we can show? Can we use their name, or should it stay anonymous?

## Case study 2: Cricket SaaS (on site as "A cricket SaaS, from an empty repository to launch")

6. How many weeks from empty repository to launch?
7. Where is the client based? (India, or another country)
8. What were the main features you built? (for example scoring, teams, matches, payments)
9. Which cloud did it run on, and how? (for example AWS with Docker on a VM, or OCI)
10. Were there separate staging and production environments?
11. Which database did you use? (for example managed PostgreSQL, plus Redis?)
12. Which tool ran the CI/CD pipeline? (for example GitHub Actions)
13. What did you use for monitoring and alerts? (for example Grafana, or the cloud's own alarms)
14. What sat in front of the app: Nginx, Caddy, Cloudflare? And which firewall rules or security groups?
15. Architecture line, first box: was there a CDN or reverse proxy in front? Which one?
16. Architecture line, second box: what was the web frontend built with?
17. Architecture line, third box: what was the backend API built with?
18. Architecture line, fourth box: which database and cache?
19. Launch: how many weeks did it take to go live? (same as question 6 if it is the same number)
20. How many active users, teams or matches did it support?
21. What uptime did it have during live use? (only if you measured it)
22. How long does one release take now? (minutes per deploy)
23. Tech stack tag: backend language and framework?
24. Tech stack tag: frontend framework?
25. Tech stack tag: database?
26. Tech stack tag: cloud provider?
27. Would the client give a short quote? Can we name them?

## Case study 3: Oracle Cloud operations (on site as "Calm, repeatable operations on Oracle Cloud")

28. How many weeks did this project take?
29. What kind of company is the client, and where are they based?
30. Which industry? (for example B2B software, SaaS)
31. How were the compartments split? (for example networking, staging, production)
32. Which infrastructure-as-code tool? (for example Terraform)
33. How did admins log in securely? (for example OCI Bastion or a VPN)
34. Where were secrets kept? (for example OCI Vault)
35. Which CI/CD runner, container registry and deploy scripts did you use?
36. What did monitoring, backups and alerts cover? (for example servers, databases, storage buckets)
37. How many developers or ops people use the runbooks you wrote?
38. Architecture line, first box: what was at the edge? (load balancer, Cloudflare, other)
39. Architecture line, second box: how was the private subnet and compute set up?
40. Architecture line, third box: which database, and did you use Object Storage and Vault?
41. How many environments or workloads did you bring under version control?
42. How many weeks did that take? (same as 28 if it is the same)
43. Roughly how many hours a week of manual work did automation save?
44. Any uptime number or cloud bill saving (in %) you can share?
45. Would the client give a short quote? Can we name them?

## Case study 4: oci-assume (your open-source tool)

46. How many GitHub stars or installs should we quote? (today GitHub shows 0 stars, so the site says nothing about numbers)
47. Roughly how many minutes a day does it save you? (only if you are happy with a rough number)

## Case study 5: AI agent platform with phone alerts

48. Two numbers, if you have them: by what % did the "gate" cut wasted AI and browser runs, and how many automated workflows does the alerting cover?

## Extra checks (things I found while checking GitHub)

A. Floci UI pull request #137 (the AWS SQS adapter) was CLOSED, not merged. The maintainers said they are carrying the SQS work into their new multi-cloud design. The site says exactly that: "proposed", not "merged". OK?
B. oci-assume on Scoop: the Scoop upload is paused in the release config (the token cannot write to the bucket yet). The site lists Homebrew, the Windows PowerShell installer, and deb/rpm packages, and does NOT say Scoop. Want to switch Scoop on?
C. Care plan: what are your on-call hours and how fast do you reply when something breaks? The site does not promise a response time yet.
D. Care plan: can clients cancel any month? The site does not say yet.
E. Services page says "each step stands on its own: start with the audit, and only go further if it makes sense". OK to keep?
F. Payment: upfront, 50/50, or after delivery? The site does not mention payment terms.
G. Is it fine to say the clinic case study is a "veterinary physiotherapy clinic network in India" (no name shown)?
H. Booking link: no free, no-account booking tool was used, so the site only has email. If you make a Cal.com account later, the link can be added.
