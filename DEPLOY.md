# Put the dashboard on Vercel

Unzip the file first. You need a free account at https://vercel.com.

## Way 1: from your computer
1. Install Node.js (version 20 or newer) from https://nodejs.org.
2. Open a terminal in the unzipped `oil-gas-dashboard` folder.
3. Run `npx vercel` and follow the questions (log in, accept the suggested settings).
4. Run `npx vercel --prod` to publish the final address.

## Way 2: through GitHub
1. Create a new repository on GitHub and upload everything inside the `oil-gas-dashboard` folder.
2. In Vercel choose **Add New → Project** and import that repository.
3. Press **Deploy**. The settings are already in `vercel.json`.

## Before you share the address
- A Vercel address can be opened by anyone who has it.
- The page shows the Schneider Electric and AVEVA logos. Make sure you have permission to use them.
- All data is simulated. No real plant, sensor or market system is connected.
