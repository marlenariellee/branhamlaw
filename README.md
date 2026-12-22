# Branham Law Offices | Netlify setup

Use the repository root for this project. Public files including index.html are in public/. Keep the functions and package files outside it. No production lead data is included.

1. Put these files in the GitHub repository connected to the firm's project. Preserve any existing DNS settings. Use a review branch first. Set the base to repository root, build command to `npm run build`, publish folder to `public`. Use a Git build, not a static folder upload. Node 22 or newer. Locally run `npm ci`, `npm test`, `npm run build`.
2. In Netlify Forms enable form detection and redeploy. Check that consultation appears. Under project notifications for form submissions, add an email notification for consultation to mbranham@branhamlawoffice.com. Confirm the address from the inbox if prompted. Netlify does not configure the recipient from the visible address on the site.
3. Enable Netlify Identity and set registration to invite only. Invite each authorized person with an individual work address. Invitations and recovery links landing on the homepage route to /staff/. After acceptance, users without approval will see an access error until step 4.
4. Copy each staff member's Identity user ID. Set a Netlify environment variable named INTAKE_STAFF for Functions, production only. Example JSON value with placeholders to replace

    {"FIRST-IDENTITY-USER-ID":"Marlon","SECOND-IDENTITY-USER-ID":"Office team"}

   Redeploy. Each listed ID has full read and update access. Remove departed IDs, redeploy and deactivate their Identity accounts. Restrict project and repository access. Do not give untrusted deploys access to production data.
5. Open /staff/ on the deployed origin and sign in. Check anonymous visitors cannot retrieve /.netlify/functions/leads. Submit synthetic data using the public form. Confirm the success message, Forms record, email receipt, and a single new dashboard entry after Refresh. Change assignment, set a follow-up and schedule a test meeting. Confirm changes after reloading. Check phone, virtual and both offices. Test reset emails. Only activate real intake after testing and firm approval.
6. Only new verified Netlify form events trigger the intake function. Spam filtering, invalid data, missing consent, or a failed function can leave a submission outside the dashboard. Check Forms and function logs regularly against dashboard totals. Existing submissions are not imported. Repeated events with the same request ID cannot overwrite staff changes. Saving a date does not create calendar events or send reminders.
7. Manage retention in all three places, Netlify Forms, the consultation-leads Blobs store keyed by request_id, and notification mailboxes. Removing a record from Forms does not erase other copies. Approve the storage, staff access, privacy notice and notification contents with the firm. Keep confidential narratives and files off this form. The dashboard is intended for a small team and loads the full lead list.

[Forms](https://docs.netlify.com/manage/forms/setup/) · [Notifications](https://docs.netlify.com/manage/forms/notifications/) · [Identity](https://docs.netlify.com/manage/security/secure-access-to-sites/identity/overview/)

## Everyday edits in VS Code

| Change | Where to edit |
| --- | --- |
| Home headline, introductions, FAQ answers, addresses, map destinations, telephone, and email | index.html. Search for the visible text or the EDIT comments. Update the destination of the link along with its label. |
| Practice names and descriptions | The six details elements inside practice-areas in index.html. Their titles also populate the consultation form. Update corresponding text links in the header dropdown if renaming an area. Keep the existing IDs to preserve incoming links. |
| Logo | The official logo in assets/branham-law.webp appears in the header and footer. CSS reverses the color on dark backgrounds. |
| Attorney photo | Replace assets/marlon-branham.jpg with a portrait JPEG with a 3 to 4 aspect ratio. Keep the filename to update the homepage automatically. The temporary headshot comes from [Avvo](https://www.avvo.com/attorneys/85201-az-marlon-branham-417263.html). Update the footer credit when replacing it. |
| Credentials | Edit the credentials aside in index.html. The admission dates come from the firm biography. The [Client Reviewed designation](https://www.lawyers.com/mesa/arizona/marlon-branham-2429101-a/) indicates a previous client review. Icons are descriptive. Replace them with official badge artwork once provided and approved. |
| Font sizes, palette, navigation, mobile layout | assets/site.css. Theme colors and font families are declared near the top. |
| Practice selection and consultation behavior | assets/site.js. The email fallback uses the public email shown on the page. |
| Old site URLs | _redirects maps three known existing pages on Netlify. Review remaining old URLs before domain cutover. |

## Visual assets

The site serves photographs and fonts locally.

- [Sandra Day O’Connor U.S. Federal Courthouse, Phoenix, Arizona](https://commons.wikimedia.org/wiki/File:Sandra_Day_O%27Connor_U.S._Federal_Courthouse,_Phoenix,_Arizona.jpg), Tony Webster, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- [Downtown Mesa Arizona](https://commons.wikimedia.org/wiki/File:Downtown_Mesa_Arizona.jpg), Ixnayonthetimmay, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- Both photographs are resized and use editorial crops and toning. Public attribution is in the footer.
- DM Sans uses the SIL Open Font License in assets/fonts.
- Lucide icons are embedded in index.html. See assets/lucide-license.txt.
- assets/justice.webp is an AI-generated illustration of Lady Justice against an Arizona-inspired skyline. To replace the artwork, use a wide image with dark space on the left and the main subject on the right. Check the phone crop and update the footer credit.

The biography is adapted from the firm's [existing attorney profile](https://www.branhamlaw.com/about-the-attorney). Street addresses follow the firm's [contact page](https://www.branhamlaw.com/contact).
