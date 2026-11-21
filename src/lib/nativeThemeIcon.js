export async function prepareNativeThemeIcon(theme, darkMode) {
    if (!window.electronAPI?.getThemeIconSource) return null;
    const image = new Image();
    image.src = await window.electronAPI.getThemeIconSource(theme);
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare the native icon");
    if (theme === "ios" && darkMode) context.filter = "invert(1)";
    const scale = 256 / Math.max(image.naturalWidth, image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    context.drawImage(
        image,
        (256 - width) / 2,
        (256 - height) / 2,
        width,
        height,
    );
    return canvas.toDataURL("image/png");
}
