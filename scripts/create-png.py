#!/usr/bin/env python3
"""
Python 脚本将 SVG 转换为 PNG
需要安装: pip install cairosvg pillow
"""

try:
    import cairosvg
    from PIL import Image
    import io
    import os
    
    def svg_to_png(svg_path, png_path, size=1024):
        """将 SVG 转换为指定尺寸的 PNG"""
        print(f"🔄 转换 {svg_path} -> {png_path} (尺寸: {size}x{size})")
        
        # 读取 SVG 文件
        with open(svg_path, 'r', encoding='utf-8') as f:
            svg_content = f.read()
        
        # 转换为 PNG 字节数据
        png_bytes = cairosvg.svg2png(
            bytestring=svg_content.encode('utf-8'),
            output_width=size,
            output_height=size
        )
        
        # 保存为文件
        with open(png_path, 'wb') as f:
            f.write(png_bytes)
        
        print(f"✅ 成功生成: {png_path}")
        return True
    
    # 主程序
    if __name__ == "__main__":
        script_dir = os.path.dirname(os.path.abspath(__file__))
        project_dir = os.path.dirname(script_dir)
        build_dir = os.path.join(project_dir, 'build')
        
        svg_path = os.path.join(build_dir, 'icon.svg')
        png_path = os.path.join(build_dir, 'icon-1024.png')
        
        if not os.path.exists(svg_path):
            print(f"❌ SVG 文件不存在: {svg_path}")
            exit(1)
        
        try:
            svg_to_png(svg_path, png_path, 1024)
            print("🎉 PNG 转换完成！")
            print(f"现在可以运行: npm run generate-icons")
        except Exception as e:
            print(f"❌ 转换失败: {e}")
            print("\n📋 请安装依赖:")
            print("pip install cairosvg pillow")

except ImportError as e:
    print("❌ 缺少依赖包")
    print("\n📋 请安装:")
    print("pip install cairosvg pillow")
    print("\n或使用在线转换:")
    print("https://cloudconvert.com/svg-to-png")
