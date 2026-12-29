# Connect the QR menu to a Google Sheet

Use the restaurant's Google account. Customer details are saved in this sheet only.

1. Create a new Google Sheet, for example "Highness Customers". Keep it private and share it only with billing staff.
2. In the sheet, open **Extensions > Apps Script**. Delete what is there, paste all of `Code.gs`, and save.
3. Open **Project Settings > Script Properties > Add script property**. Name it `SECRET` and set a long random value.
4. Click **Deploy > New deployment > Web app**. Set **Execute as: Me** and **Who has access: Anyone**. Deploy, approve the access request, and copy the URL ending in `/exec`.
5. In Vercel, open the project's **Settings > Environment Variables** and add:
   - `GUEST_SHEET_URL`: the `/exec` URL
   - `GUEST_SHEET_SECRET`: the same value as `SECRET`
6. Redeploy the site, then open `/qr` and submit your own details. A row should appear in the **Customers** tab.

"Anyone" only lets the website reach the script. Entries without the secret are refused, and the sheet stays private.

If you edit `Code.gs` later, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.
