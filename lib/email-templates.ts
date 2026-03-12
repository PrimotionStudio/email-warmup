export interface EmailTemplate {
  subject: string;
  body: string;
}

// Standard business email templates for warmup
export const emailTemplates: EmailTemplate[] = [
  {
    subject: "Project Status Update - Week of March 10",
    body: "Hi,\n\nI wanted to share a quick update on the current project deliverables. We've made good progress on the main components and are on track for the scheduled release. Please let me know if you need any additional details.\n\nBest regards",
  },
  {
    subject: "Meeting Recap - March 8 Sync",
    body: "Thanks for joining the meeting yesterday. I've attached the action items we discussed. Please review and confirm your tasks by EOD Friday.\n\nLooking forward to our next sync.\n\nBest",
  },
  {
    subject: "Invoice #2024-045 - Payment Reminder",
    body: "Hello,\n\nI wanted to follow up on invoice #2024-045 for the services rendered last month. Payment is due within 30 days. Please let me know if you need any documentation.\n\nThank you",
  },
  {
    subject: "Document Review Request",
    body: "Hi,\n\nCould you review the attached document and provide feedback? Your expertise would be valuable for this project. Please respond with your comments when you have a chance.\n\nThanks",
  },
  {
    subject: "Onboarding Next Steps",
    body: "Welcome to the team! I wanted to provide you with the next steps in your onboarding process. You should receive login credentials and access information by EOD today.\n\nLet me know if you have any questions.\n\nBest regards",
  },
  {
    subject: "Quick Check-in",
    body: "Hi,\n\nJust reaching out to see how things are going on your end. We should reconnect soon to discuss upcoming initiatives.\n\nHope to hear from you soon.\n\nBest",
  },
  {
    subject: "Partnership Opportunity",
    body: "Hello,\n\nI came across your profile and thought there might be some great synergies between our organizations. Would you be open to a quick call to explore potential collaboration?\n\nLooking forward to connecting.\n\nBest regards",
  },
  {
    subject: "Q1 Planning - Input Needed",
    body: "Hi,\n\nWe're finalizing our Q1 planning and would appreciate your input on the upcoming priorities. Please share your thoughts and availability for a planning session.\n\nThanks",
  },
  {
    subject: "Thank You - Successful Collaboration",
    body: "Hi,\n\nI wanted to thank you for the excellent work on the recent project. Your contributions were instrumental in achieving our goals. Let's stay connected for future opportunities.\n\nBest regards",
  },
  {
    subject: "Resource Request - Project Support",
    body: "Hello,\n\nWe're looking to allocate additional resources to an upcoming initiative and wondered if your team might be available. Do you have capacity to discuss this?\n\nThanks",
  },
  {
    subject: "Training Session Scheduled - March 15",
    body: "Hi,\n\nWe have a training session scheduled for March 15 at 2 PM. Please confirm your attendance and let me know if you have any dietary restrictions.\n\nLooking forward to seeing you there.\n\nBest",
  },
  {
    subject: "Bug Fix Deployment - v2.1.5",
    body: "Hello,\n\nWe've released version 2.1.5 with several bug fixes and improvements. Please update your instance when convenient. Detailed release notes are attached.\n\nThank you",
  },
  {
    subject: "Annual Review Scheduling",
    body: "Hi,\n\nIt's time to schedule annual reviews. Please submit your availability for a 1-on-1 meeting in the coming weeks.\n\nThanks",
  },
  {
    subject: "Conference Attendance - Early Bird Pricing",
    body: "Hello,\n\nEarly bird pricing for the upcoming industry conference ends this Friday. Would you like to attend? Let me know and I can get you registered.\n\nBest regards",
  },
  {
    subject: "System Maintenance Notice",
    body: "Hi,\n\nWe have scheduled system maintenance for this weekend from 11 PM to 1 AM UTC. There will be brief downtime. Thank you for your patience.\n\nBest",
  },
  {
    subject: "Client Feedback Summary",
    body: "Hello,\n\nI wanted to share some feedback from recent client interviews. There are some great insights about feature prioritization. Can we schedule time to discuss?\n\nThanks",
  },
  {
    subject: "New Policy Update - Effective Immediately",
    body: "Hi,\n\nWe've updated our remote work policy to provide more flexibility. Please review the attached document and let me know if you have questions.\n\nBest regards",
  },
  {
    subject: "Expense Report Approval",
    body: "Hello,\n\nYour recent expense report has been reviewed and approved. The reimbursement should appear in your account within 3-5 business days.\n\nThank you",
  },
  {
    subject: "Project Milestone Reached",
    body: "Hi,\n\nExciting news! We've reached a major milestone on the current project. Great work to everyone involved. Let's celebrate with a team gathering next week.\n\nBest",
  },
  {
    subject: "Knowledge Base Article - Best Practices",
    body: "Hello,\n\nI've published a new knowledge base article on best practices. Please share it with your team and provide any feedback.\n\nBest regards",
  },
  {
    subject: "Subscription Renewal - Action Required",
    body: "Hi,\n\nYour subscription is set to renew on March 20. To make changes, please log in to your account before that date.\n\nThanks",
  },
  {
    subject: "Customer Success Check-in",
    body: "Hello,\n\nWe want to ensure you're getting maximum value from our solution. Can we schedule a brief call to discuss your experience?\n\nBest regards",
  },
  {
    subject: "Networking Opportunity",
    body: "Hi,\n\nThere's a networking event coming up on March 22. I thought it would be great to connect there. Are you planning to attend?\n\nLooking forward to it.\n\nBest",
  },
  {
    subject: "Feedback on Proposal",
    body: "Hello,\n\nThank you for reviewing our proposal. We'd love to hear your thoughts and discuss next steps. Are you available for a call this week?\n\nBest regards",
  },
  {
    subject: "Team Building Event - RSVP by Friday",
    body: "Hi,\n\nWe're organizing a team building event for next month. Please RSVP by Friday with your preferences. More details are in the attached form.\n\nThanks",
  },
  {
    subject: "Product Roadmap Update",
    body: "Hello,\n\nI wanted to share our updated product roadmap for the next quarter. Your feedback on priorities would be appreciated.\n\nBest regards",
  },
  {
    subject: "Certification Program Available",
    body: "Hi,\n\nWe've launched a new certification program. It might be valuable for your professional development. Let me know if you're interested.\n\nBest",
  },
  {
    subject: "Analytics Report - February Performance",
    body: "Hello,\n\nOur February analytics show positive growth across key metrics. I've attached the detailed report. Let's discuss implications in our next meeting.\n\nThanks",
  },
  {
    subject: "Integration Update - API v3 Available",
    body: "Hi,\n\nAPI v3 is now available with enhanced features. We recommend migrating when possible. Documentation and migration guide are attached.\n\nBest regards",
  },
  {
    subject: "Annual Charity Drive - Your Support Needed",
    body: "Hello,\n\nWe're organizing our annual charity drive. If you'd like to participate or donate, please let me know. Every contribution helps!\n\nBest",
  },
  {
    subject: "Security Patch Deployment",
    body: "Hi,\n\nA critical security patch has been released and deployed. Please ensure all your systems are updated. No action required if using our hosted solution.\n\nBest regards",
  },
  {
    subject: "Mentorship Program Launch",
    body: "Hello,\n\nWe're launching a mentorship program. Would you be interested in either mentoring or being mentored? I'd love to discuss opportunities with you.\n\nThanks",
  },
  {
    subject: "Contract Renewal - Annual Terms",
    body: "Hi,\n\nYour service contract is up for renewal. I wanted to reach out to discuss terms and any changes to your requirements.\n\nBest regards",
  },
  {
    subject: "Webinar Invitation - Industry Expert Panel",
    body: "Hello,\n\nWe have a webinar scheduled with industry experts discussing future trends. I thought you might find it interesting. Registration link attached.\n\nBest",
  },
  {
    subject: "Feedback Request - User Experience",
    body: "Hi,\n\nWe're conducting UX research and would appreciate 15 minutes of your time. Your insights would be invaluable for our improvements.\n\nThanks",
  },
  {
    subject: "Office Supplies Order",
    body: "Hello,\n\nI'm placing a supplies order this week. If you need anything, please send me your list by EOD Thursday.\n\nBest regards",
  },
  {
    subject: "Announcement - New Team Members",
    body: "Hi,\n\nPlease join us in welcoming our new team members! I've shared their bios below. Looking forward to great collaboration.\n\nBest",
  },
  {
    subject: "Compliance Training - Deadline March 30",
    body: "Hello,\n\nCompliace training is mandatory and must be completed by March 30. Please access it through your dashboard. Questions?\n\nBest regards",
  },
  {
    subject: "Process Improvement Initiative",
    body: "Hi,\n\nWe're implementing a new process to improve efficiency. Training will begin next month. Your input on the transition would be appreciated.\n\nThanks",
  },
  {
    subject: "Referral Program - Earn Rewards",
    body: "Hello,\n\nOur referral program offers great rewards. If you know potential customers, I'd love to discuss this opportunity with you.\n\nBest regards",
  },
  {
    subject: "Performance Bonus Announcement",
    body: "Hi,\n\nGreat news! Performance bonuses for Q4 have been approved. Details and payment dates are in the attached document.\n\nCongratulations!",
  },
  {
    subject: "Board Meeting Minutes",
    body: "Hello,\n\nI've attached the minutes from yesterday's board meeting. Key decisions and action items are highlighted. Let's sync up soon.\n\nBest regards",
  },
  {
    subject: "Tool Migration - New Platform",
    body: "Hi,\n\nWe're migrating to a new platform next month. Initial training is scheduled for March 18. Your participation is important.\n\nBest",
  },
  {
    subject: "Customer Case Study",
    body: "Hello,\n\nWe'd like to feature you in a case study. Would you be interested in discussing how we can tell your success story?\n\nBest regards",
  },
  {
    subject: "Policy Feedback Needed",
    body: "Hi,\n\nWe're updating our workplace policies and would like your feedback. Please review and share your thoughts by end of week.\n\nThanks",
  },
  {
    subject: "Research Participation - User Study",
    body: "Hello,\n\nWe're conducting research to improve our offering. Compensation provided for participation. Interested?\n\nBest regards",
  },
  {
    subject: "Budget Planning - Input Deadline",
    body: "Hi,\n\nBudget planning for next fiscal year is underway. Please submit your department's requirements by April 1.\n\nThanks",
  },
  {
    subject: "Success Story - Happy to Share Details",
    body: "Hello,\n\nWe achieved amazing results with the recent initiative. I'd love to discuss what worked and how we can replicate it.\n\nBest",
  },
  {
    subject: "Cross-Team Collaboration Opportunity",
    body: "Hi,\n\nThere's an opportunity for our teams to collaborate on an exciting project. Are you interested in exploring this further?\n\nBest regards",
  },
  {
    subject: "Service Level Metrics - On Track",
    body: "Hello,\n\nOur service levels continue to exceed targets. This is great news for our customers. Well done to the entire team!\n\nBest",
  },
];

export const replyTemplates: EmailTemplate[] = [
  {
    subject: "RE: {original_subject}",
    body: "Thanks for reaching out! I appreciate you taking the time to connect. Looking forward to collaborating on this.\n\nBest regards",
  },
  {
    subject: "RE: {original_subject}",
    body: "Thanks for the update! This looks great. I'll review and get back to you with feedback shortly.\n\nBest",
  },
  {
    subject: "RE: {original_subject}",
    body: "I received your message. This is very helpful information. Let's discuss further in our next meeting.\n\nBest regards",
  },
  {
    subject: "RE: {original_subject}",
    body: "Thanks for keeping me in the loop. I'm glad to see progress on this initiative.\n\nBest",
  },
  {
    subject: "RE: {original_subject}",
    body: "Appreciate you sharing this. I'll review the details and follow up with any questions.\n\nBest regards",
  },
  {
    subject: "RE: {original_subject}",
    body: "Sounds good! Count me in. Please send over any additional details I should know.\n\nBest",
  },
];

export function getRandomTemplate(): EmailTemplate {
  const randomIndex = Math.floor(Math.random() * emailTemplates.length);
  return emailTemplates[randomIndex];
}

export function getRandomReplyTemplate(): EmailTemplate {
  const randomIndex = Math.floor(Math.random() * replyTemplates.length);
  return replyTemplates[randomIndex];
}

export function getRandomSenderName(): string {
  const firstNames = [
    "Alex",
    "Jordan",
    "Casey",
    "Taylor",
    "Morgan",
    "Blake",
    "Drew",
    "Riley",
    "Sam",
    "Chris",
    "Michael",
    "Sarah",
    "David",
    "Jennifer",
    "Robert",
    "Lisa",
  ];
  const lastNames = [
    "Smith",
    "Johnson",
    "Williams",
    "Brown",
    "Jones",
    "Garcia",
    "Miller",
    "Davis",
    "Rodriguez",
    "Martinez",
    "Hernandez",
    "Lopez",
    "Gonzalez",
    "Wilson",
    "Anderson",
    "Thomas",
  ];

  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];

  return `${firstName} ${lastName}`;
}
