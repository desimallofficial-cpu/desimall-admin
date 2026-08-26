DESIMALL ADMIN — STANDALONE REPOSITORY v1.0.1

Repository:
desimall-admin

This package was built directly from the uploaded DesiMallDemo/frontend source.

Structure:
  index.html              -> redirects to admin/index.html
  admin/                  -> all Admin pages
  js/                     -> shared/admin JavaScript runtime
  css/                    -> shared/admin styles
  assets/                 -> shared images/assets
  pages/notifications.html
  pages/tez.html

Included:
- Existing Admin dashboard and management pages
- Existing Finance / COD / Returns / Seller / Rider / Tez / Support pages
- Real Admin Support typing patch v1.0.1 already overlaid:
  admin/support.html
  js/admin-support.js
  js/api.js
  css/support.css

IMPORTANT:
Real typing needs Backend v1.0.5 and Rider v1.0.11 to be deployed too.

GitHub commit:
Initialize standalone DesiMall Admin v1.0.1

Render:
Create a new Static Site connected to desimall-admin.
Build command: leave blank
Publish directory: .

Reference audit notes:
- return-inspections.html: ${this.esc(x.PickupProofURL)}
- return-inspections.html: ${this.esc(x.ReceivedProofURL)}
