#!/bin/bash

# 脚本用于生成 macOS .icns 图标文件
# 需要先将 SVG 转换为高分辨率 PNG

echo "🎨 开始生成 macOS 图标..."

# 创建 build 目录（如果不存在）
mkdir -p build

# 创建临时目录
ICONSET_DIR="build/icon.iconset"
mkdir -p "$ICONSET_DIR"

# 检查是否存在基础 PNG 文件
BASE_PNG="build/icon-1024.png"

if [ ! -f "$BASE_PNG" ]; then
    echo "❌ 未找到基础 PNG 文件: $BASE_PNG"
    echo "请先将 SVG 转换为 1024x1024 的 PNG 文件"
    echo ""
    echo "你可以："
    echo "1. 在线转换: https://cloudconvert.com/svg-to-png"
    echo "2. 使用 Sketch/Figma 导出"
    echo "3. 使用 Inkscape: inkscape -w 1024 -h 1024 build/icon.svg -o build/icon-1024.png"
    exit 1
fi

echo "📐 生成不同尺寸的图标..."

# 使用 sips 生成不同尺寸 (macOS 内置工具)
sips -z 16 16 "$BASE_PNG" --out "$ICONSET_DIR/icon_16x16.png" > /dev/null
sips -z 32 32 "$BASE_PNG" --out "$ICONSET_DIR/icon_16x16@2x.png" > /dev/null
sips -z 32 32 "$BASE_PNG" --out "$ICONSET_DIR/icon_32x32.png" > /dev/null
sips -z 64 64 "$BASE_PNG" --out "$ICONSET_DIR/icon_32x32@2x.png" > /dev/null
sips -z 128 128 "$BASE_PNG" --out "$ICONSET_DIR/icon_128x128.png" > /dev/null
sips -z 256 256 "$BASE_PNG" --out "$ICONSET_DIR/icon_128x128@2x.png" > /dev/null
sips -z 256 256 "$BASE_PNG" --out "$ICONSET_DIR/icon_256x256.png" > /dev/null
sips -z 512 512 "$BASE_PNG" --out "$ICONSET_DIR/icon_256x256@2x.png" > /dev/null
sips -z 512 512 "$BASE_PNG" --out "$ICONSET_DIR/icon_512x512.png" > /dev/null
sips -z 1024 1024 "$BASE_PNG" --out "$ICONSET_DIR/icon_512x512@2x.png" > /dev/null

echo "🔄 生成 .icns 文件..."

# 使用 iconutil 生成 .icns 文件 (macOS 内置工具)
iconutil -c icns "$ICONSET_DIR" -o "build/icon.icns"

if [ -f "build/icon.icns" ]; then
    echo "✅ 成功生成 build/icon.icns"
    
    # 清理临时文件
    rm -rf "$ICONSET_DIR"
    
    # 显示文件信息
    ls -la build/icon.icns
else
    echo "❌ 生成 .icns 文件失败"
    exit 1
fi

echo "🎉 图标生成完成！"
