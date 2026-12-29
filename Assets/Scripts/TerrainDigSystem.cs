
using UnityEngine;

public class TerrainDigSystem : MonoBehaviour
{
    [Header("Terrain")]
    public Terrain terrain;

    [Header("Dig Settings")]
    [Range(0.5f, 10f)]
    public float digRadius = 2f;

    [Range(0.05f, 3f)]
    public float digDepth = 0.5f;

    [Range(8, 64)]
    public int resolution = 32;

    public void DigAt(Vector3 worldPosition)
    {
        if (terrain == null) return;

        TerrainData data = terrain.terrainData;

        Vector3 local = worldPosition - terrain.transform.position;
        Vector3 size = data.size;

        int hmResolution = data.heightmapResolution;

        int centerX = Mathf.RoundToInt(
            local.x / size.x * (hmResolution - 1));

        int centerZ = Mathf.RoundToInt(
            local.z / size.z * (hmResolution - 1));

        int radiusX = Mathf.CeilToInt(
            digRadius / size.x * (hmResolution - 1));

        int radiusZ = Mathf.CeilToInt(
            digRadius / size.z * (hmResolution - 1));

        int startX = Mathf.Clamp(
            centerX - radiusX, 0, hmResolution - 1);

        int startZ = Mathf.Clamp(
            centerZ - radiusZ, 0, hmResolution - 1);

        int endX = Mathf.Clamp(
            centerX + radiusX, 0, hmResolution - 1);

        int endZ = Mathf.Clamp(
            centerZ + radiusZ, 0, hmResolution - 1);

        int width = endX - startX + 1;
        int height = endZ - startZ + 1;

        float[,] heights = data.GetHeights(
            startX, startZ, width, height);

        for (int z = 0; z < height; z++)
        {
            for (int x = 0; x < width; x++)
            {
                int worldX = startX + x;
                int worldZ = startZ + z;

                float dx = (worldX - centerX) *
                    size.x / (hmResolution - 1);

                float dz = (worldZ - centerZ) *
                    size.z / (hmResolution - 1);

                float distance = Mathf.Sqrt(
                    dx * dx + dz * dz);

                if (distance > digRadius) continue;

                float falloff = 1f -
                    Mathf.SmoothStep(
                        0f, 1f, distance / digRadius);

                float depth = digDepth * falloff;

                heights[z, x] = Mathf.Max(
                    0f,
                    heights[z, x] - depth / size.y
                );
            }
        }

        data.SetHeightsDelayLOD(
            startX, startZ, heights);

        data.SyncHeightmap();
    }
}
