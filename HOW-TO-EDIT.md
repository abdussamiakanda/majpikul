# How to edit this website

You never need to touch the code. Everything you can read or see on the site is in the `content` folder.

## The easy way: the editing page

1. Open the website's address with `/admin` at the end.
2. Sign in. The first time, follow "Signing in for the first time" below.
3. Choose a page: Home page, Research, Publications, Academia, Gallery, or Contact and site details.
4. Change what you like and press **Save** at the top right.

The website updates itself a minute or two later.

**Add a paper.** Open Publications, press **Add Publication**, choose the kind, and fill in the boxes. The site puts it in the right place, sorted by year, and counts the papers for you.

**Add a photo.** Open Gallery, press **Add Photo**, then **Browse**, and pick any photo from your computer or phone. It is made smaller and turned upright automatically.

**Change the order.** Drag an item by the `=` in its grey bar.

**Remove something.** Open the item and press the `×` in its grey bar. Nothing changes on the site until you save.

**Undo.** If you have not saved yet, just leave the page without saving. After saving, ask whoever looks after the site: every earlier version is kept.

### Signing in for the first time

You need a GitHub account that is allowed to change this website. Then:

1. On the `/admin` page, press **Sign In Using Access Token**.
2. In the window that opens, click the link to the GitHub settings page.
3. On GitHub, under Repository access, choose **Only select repositories** and pick the website's repository.
4. Press **Generate token** at the bottom and copy the long code that appears.
5. Go back to the `/admin` page, paste the code, and press **Sign In**.

Treat the code like a password: do not send it to anyone. When it expires, GitHub sends an email, and you make a new one
the same way.

## The other way: the files themselves

| File in `content` | What it holds |
| --- | --- |
| `home.yml` | Introduction, portrait, research panels, timeline |
| `research.yml` | Research projects and figures |
| `publications.yml` | Papers, talks and posters |
| `academia.yml` | Education, jobs, skills, awards |
| `gallery.yml` | Photos and their captions |
| `site.yml` | Name, email, phone, address, profile links |
| `images` | All photos and figures |

Open a file in any text editor. Each line is a label, a colon, and the text:

```yaml
place: Fort Collins, Colorado
```

- Change only the text after the colon.
- Keep the spaces at the start of each line as they are.
- If your text contains a colon followed by a space, put single quotes around all of it: `title: 'Spin waves: a review'`
- To add an item, copy an existing one, from its `-` to just before the next `-`, and paste it below.
- For a photo, put the picture in `content/images` and write its file name after `image:`.

If there is a typing mistake, the site keeps showing the last good version, and the error message names the file and the line.

## Good to know

- Words in curly brackets, such as `{journal}`, are filled in by the site. Leave them as they are.
- Page names, buttons and the moving drawings are part of the design, not of the content.
