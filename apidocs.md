## Create Task

```bash
curl --location --request POST 'https://api.302.ai/sora/v2/video' \
--header 'Authorization: Bearer ' \
--header 'Content-Type: application/json' \
--data-raw '{
    "model": "sora-2",
    "orientation": "portrait",
    "prompt": "@sama 在天安门前敬礼，说：祖国生日快乐",
    "images":[]
}'
```

```json
{
  "code": 200,
  "data": {
    "createdAt": "2025-10-04 14:19:37",
    "executionTime": 0,
    "hasNsfwContents": [],
    "id": "sora-2:task_01k6py0dtpedgavt66he263hkr",
    "model": "sora-2",
    "outputs": [],
    "status": "created",
    "timings": {
      "inference": 0
    }
  },
  "message": "success"
}
```

## Get Task Result

```bash
curl --location --request GET 'https://api.302.ai/sora/v2/video/' \
--header 'Authorization: Bearer '
```

```json
{
  "code": 200,
  "data": {
    "created_at": "2025-10-04 14:29:48",
    "error": null,
    "executionTime": 0,
    "has_nsfw_contents": [],
    "id": "sora-2:task_01k6py0dtpedgavt66he263hkr",
    "model": "sora-2",
    "outputs": [
      "https://filesystem.site/gptimage/vg-assets/assets%2Ftask_01k6py0dtpedgavt66he263hkr%2Ftask_01k6py0dtpedgavt66he263hkr_genid_3345ab07-6bf4-4ee4-85b2-bf1959bb11ff_25_10_04_06_23_085435%2Fvideos%2F00000_wm%2Fsrc.mp4?st=2025-10-04T04%3A50%3A16Z&se=2025-10-10T05%3A50%3A16Z&sks=b&skt=2025-10-04T04%3A50%3A16Z&ske=2025-10-10T05%3A50%3A16Z&sktid=a48cca56-e6da-484e-a814-9c849652bcb3&skoid=aa5ddad1-c91a-4f0a-9aca-e20682cc8969&skv=2019-02-02&sv=2018-11-09&sr=b&sp=r&spr=https%2Chttp&sig=HCIRQQ8PwMDjtXh%2B6m6yAUBzEkPV2Km6mglxxoQSkyk%3D&az=oaivgprodscus"
    ],
    "status": "completed",
    "timings": {
      "inference": 0
    }
  },
  "message": "success"
}
```
