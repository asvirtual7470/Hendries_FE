# Google Search Console Setup Guide

## 🎯 Overview
This guide will help you verify your website with Google Search Console and submit your sitemap for indexing.

---

## Step 1: Access Google Search Console

1. Go to [Google Search Console](https://search.google.com/search-console)
2. Sign in with your Google account (use the account you want to manage the site with)

---

## Step 2: Add Your Property

1. Click **"Add Property"** or **"Start Now"**
2. You'll see two options:
   - **Domain** (recommended): Verifies all URLs across all subdomains (http/https, www/non-www)
   - **URL prefix**: Verifies only the specific URL you enter

### Recommended: Choose "Domain"
- Enter: `hendries.io`
- Click **Continue**

---

## Step 3: Verify Ownership

Google will present several verification methods. Here are the most common:

### Method 1: HTML Tag (Easiest for your setup)

1. Google will provide a meta tag that looks like:
   ```html
   <meta name="google-site-verification" content="YOUR_VERIFICATION_CODE_HERE" />
   ```

2. Copy the entire tag

3. Open `index.html` in your project

4. Find line 109 which currently has:
   ```html
   <!-- <meta name="google-site-verification" content="your-verification-code" /> -->
   ```

5. Replace it with your verification tag (remove the comment markers):
   ```html
   <meta name="google-site-verification" content="YOUR_ACTUAL_CODE_FROM_GOOGLE" />
   ```

6. Save the file and deploy your website

7. Go back to Google Search Console and click **"Verify"**

### Method 2: DNS Record (Alternative)

If you manage your domain's DNS settings:

1. Google will provide a TXT record
2. Add this TXT record to your domain's DNS settings
3. Wait for DNS propagation (can take a few hours)
4. Return to Google Search Console and click **"Verify"**

---

## Step 4: Submit Your Sitemap

Once verified:

1. In Google Search Console, go to **Sitemaps** (in the left sidebar under "Indexing")
2. Enter your sitemap URL: `https://hendries.io/sitemap.xml`
3. Click **Submit**

You should see:
- ✅ Success - "Sitemap submitted"
- Google will start crawling your site within a few days

---

## Step 5: Monitor Performance

### What to Check:

1. **Performance** → View search impressions, clicks, and rankings
2. **Coverage** → See which pages are indexed
3. **Enhancements** → Check for mobile usability issues
4. **URL Inspection** → Test individual pages for indexing

### Initial Indexing Timeline:
- **Verification**: Immediate
- **First crawl**: 1-3 days
- **First indexing**: 3-7 days
- **Ranking improvement**: 2-4 weeks

---

## Step 6: Request Indexing (Optional but Recommended)

To speed up indexing:

1. Go to **URL Inspection** in Google Search Console
2. Enter your homepage URL: `https://hendries.io/`
3. Click **"Request Indexing"**
4. Repeat for important pages as they're added

---

## Additional SEO Tips

### 1. Create a Google My Business Profile
If you have a physical location, claim your business on Google Maps.

### 2. Submit to Other Search Engines

**Bing Webmaster Tools:**
- URL: https://www.bing.com/webmasters
- Similar process to Google Search Console
- Can import settings from Google Search Console

**Yandex (if targeting Russian markets):**
- URL: https://webmaster.yandex.com/

### 3. Monitor These Metrics Weekly

- Total impressions (how often your site appears in search)
- Click-through rate (CTR)
- Average position in search results
- Coverage errors (pages not indexed)

### 4. Build Backlinks

Google values sites that other reputable sites link to:
- Industry directories
- Partner websites
- Blog guest posts
- Social media profiles

---

## Troubleshooting

### "Site cannot be verified"
- Make sure your website is live and accessible
- Check that the verification code is in the `<head>` section
- Clear your browser cache and try again

### "Sitemap could not be read"
- Verify the sitemap URL is correct and accessible
- Check that `sitemap.xml` is in your `public/` folder
- Ensure your web server is serving XML files correctly

### "Coverage issues detected"
- This is normal initially
- Google will crawl your site over time
- Use "Request Indexing" for urgent pages

---

## Quick Reference: Your SEO Assets

| Asset | Location | URL |
|-------|----------|-----|
| Sitemap | `/public/sitemap.xml` | `https://hendries.io/sitemap.xml` |
| Robots.txt | `/public/robots.txt` | `https://hendries.io/robots.txt` |
| OG Image | `/public/og-image.jpg` | `https://hendries.io/og-image.jpg` |
| Favicon | `/public/favicon.png` | `https://hendries.io/favicon.png` |

---

## Next Steps After Setup

1. ✅ Complete Google Search Console verification
2. ✅ Submit sitemap
3. ✅ Request indexing for homepage
4. 📊 Monitor performance weekly
5. 📝 Create quality content regularly
6. 🔗 Build backlinks from industry sources
7. 📱 Test mobile usability
8. ⚡ Monitor site speed (use Google PageSpeed Insights)

---

## Need Help?

- [Google Search Console Help Center](https://support.google.com/webmasters)
- [Google SEO Starter Guide](https://developers.google.com/search/docs/beginner/seo-starter-guide)
- [Sitemap Protocol](https://www.sitemaps.org/protocol.html)

---

**Created for Hendrie's Cold Storage Solutions**
Last updated: October 28, 2025
