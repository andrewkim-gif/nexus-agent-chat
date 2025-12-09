# 패키지 배포 가이드

## 배포 전 준비사항

### 1. npm 계정 설정

```bash
# npm 로그인
npm login

# 계정 확인
npm whoami
```

### 2. 패키지 정보 확인

- `package.json`의 `name`, `version`, `description` 확인
- `repository` URL 확인
- `license` 확인

### 3. 빌드 확인

```bash
# 빌드 실행
npm run build

# 빌드 결과 확인
ls -la dist/
```

## 배포 방법

### 방법 1: npm publish (공개 패키지)

```bash
# 1. 버전 업데이트
npm version patch   # 0.1.0 -> 0.1.1
# 또는
npm version minor   # 0.1.0 -> 0.2.0
# 또는
npm version major   # 0.1.0 -> 1.0.0

# 2. 배포
npm publish

# 3. 확인
npm view nexus-agent-chat
```

### 방법 2: npm publish --access public (스코프 패키지)

일반 패키지(`nexus-agent-chat`)는 기본적으로 public이므로:

```bash
npm publish
```

### 방법 3: 배포 스크립트 사용

`package.json`에 스크립트 추가:

```json
{
  "scripts": {
    "prepublishOnly": "npm run build",
    "publish:public": "npm run build && npm publish --access public",
    "publish:patch": "npm version patch && npm publish --access public",
    "publish:minor": "npm version minor && npm publish --access public",
    "publish:major": "npm version major && npm publish --access public"
  }
}
```

사용:

```bash
npm run publish:patch
```

## 배포 후 확인

```bash
# 패키지 정보 확인
npm view nexus-agent-chat

# 특정 버전 확인
npm view nexus-agent-chat@0.1.0

# 설치 테스트
npm install nexus-agent-chat@latest
```

## 버전 관리 전략

### Semantic Versioning (SemVer)

- **MAJOR** (1.0.0): 호환되지 않는 API 변경
- **MINOR** (0.1.0): 하위 호환 기능 추가
- **PATCH** (0.0.1): 하위 호환 버그 수정

### 개발 단계

- `0.x.x` - 개발 중 (베타)
- `1.0.0` - 안정 버전

## 배포 체크리스트

- [ ] `package.json` 정보 확인
- [ ] 빌드 성공 확인
- [ ] `dist/` 폴더에 모든 파일 포함 확인
- [ ] `.npmignore` 설정 확인
- [ ] README.md 완성
- [ ] 버전 번호 업데이트
- [ ] npm 로그인 확인
- [ ] 배포 실행
- [ ] 배포 후 설치 테스트

## 문제 해결

### 이미 존재하는 패키지 이름

```bash
# 패키지 이름 변경 필요
# package.json의 "name" 필드 수정
```

### 권한 오류

```bash
# 스코프 패키지의 경우 조직에 가입 필요
# 또는 --access public 사용
npm publish --access public
```

### 배포 취소 (24시간 이내)

```bash
npm unpublish nexus-agent-chat@0.1.0
```

## CI/CD 자동 배포 (선택)

GitHub Actions 예제:

```yaml
# .github/workflows/publish.yml
name: Publish Package

on:
  release:
    types: [created]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm run build
      - run: npm publish --access public
        env:
          NODE_AUTH_TOKEN: ${{secrets.NPM_TOKEN}}
```

