# Basta Laptop Bags

![CI](https://github.com/YOUR_USERNAME/laptop-bags-app/actions/workflows/ci.yml/badge.svg?branch=main)

Laptop bags web store (Node.js, no npm dependencies) with a GitHub Actions CI pipeline.

> `YOUR_USERNAME` ko apne GitHub username se badlen, warna badge nazar nahi aayega.

## Screenshots

### 1. Home page
![Home page](docs/screenshots/1-home.png)

### 2. Cart aur order form
![Cart aur order form](docs/screenshots/2-cart.png)

### 3. Order placed
![Order confirmation](docs/screenshots/3-order-placed.png)

## API
| Method | Path | Kaam |
|---|---|---|
| GET | `/health` | App chal rahi hai ya nahi |
| GET | `/api/products?type=sleeve&search=slim` | Products, filter ke saath |
| POST | `/api/orders` | Order: `name`, `phone`, `address`, `items: [{id, qty}]` |

## Features
- Product list, search aur type filter
- Cart aur order form (total server par calculate hota hai)
- `/health` endpoint, automated tests, Docker image
- Demo only: orders save nahi hote aur koi payment nahi li jati

## Project structure
```
.github/workflows/ci.yml   CI pipeline
src/                       server, business logic, products
public/                    frontend (HTML, CSS, JS)
test/app.test.js           automated tests
scripts/check-syntax.js    syntax check
docs/screenshots/          README ki images
Dockerfile                 container image
```

## Step by step implementation

### Step 1: Software install karen
Node.js 24 ya us se naya, Git, Docker Desktop, aur aik GitHub account.
```bash
node -v
git --version
docker --version
```

### Step 2: App local chalayen
Zip extract karen, folder mein terminal kholen:
```bash
npm start
```
Browser mein http://localhost:3000 kholen. Band karne ke liye `Ctrl+C`.

### Step 3: Syntax check aur tests
```bash
npm run lint
npm test
```

### Step 4: Docker se test karen
Docker Desktop chalu hona chahiye.
```bash
docker build -t laptop-bags .
docker run --rm -p 3000:3000 laptop-bags
```

### Step 5: GitHub repository banayen
GitHub par **New repository** dabayen, naam `laptop-bags-app` rakhen.
README, .gitignore ya license add **na** karen (repo khali rahe).

### Step 6: Code push karen
Pehle is README mein `YOUR_USERNAME` badlen, phir:
```bash
git init -b main
git add .
git commit -m "Add laptop bags app with CI pipeline"
git remote add origin https://github.com/YOUR_USERNAME/laptop-bags-app.git
git push -u origin main
```

### Step 7: Pipeline verify karen
1. Repository ka **Actions** tab kholen.
2. **CI** run par click karen.
3. Teeno jobs (Node 24, Node 26, Docker) par green tick ka intezar karen.
4. Repository ke home page par badge **passing** dikhana chahiye.

### Step 8: Pull request trigger test karen
```bash
git switch -c feature/test-pr
# koi choti si tabdeeli karen, maslan src/products.js mein koi description
git commit -am "Update product description"
git push -u origin feature/test-pr
```
GitHub par **Compare & pull request** dabayen. PR ke andar CI checks chalte nazar aayenge.
Green hone par **Merge** karen.

## CI workflow ki samajh (`ci.yml`)
| Hissa | Kaam |
|---|---|
| `on: push / pull_request` | `main` branch par push ya PR se pipeline chalti hai |
| `permissions` | Pipeline ko sirf code parhne ki ijazat |
| `test` job | Node 24 aur 26 par syntax check aur tests |
| `needs: test` | Tests fail hon to Docker job nahi chalti |
| `docker` job | Image build, container start, `/health` aur products API check |
| `if: always()` | Fail hone par bhi container logs dikhata hai |

## Aam masail
| Masla | Hal |
|---|---|
| Actions tab mein kuch nahi | File ka path bilkul `.github/workflows/ci.yml` ho, branch ka naam `main` ho |
| Badge "no status" ya toota hua | Username aur repo naam check karen, pehla run mukammal hone den |
| Push par password reject | Password ki jagah browser sign-in ya Personal Access Token use karen |
| Token se workflow file push reject | Token ko `workflow` permission den |
| Port 3000 busy | `docker run -p 8080:3000 laptop-bags` chala kar port 8080 kholen |
| YAML error | Indentation spaces se karen, tabs se nahi |
