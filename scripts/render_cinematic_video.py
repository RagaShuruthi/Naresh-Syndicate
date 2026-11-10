import cv2
import numpy as np
import os
import math

def ease_in_out_quad(t):
    return 2 * t * t if t < 0.5 else 1 - math.pow(-2 * t + 2, 2) / 2

def ease_out_cubic(t):
    return 1 - math.pow(1 - t, 3)

def ease_in_cubic(t):
    return t * t * t

def render_cinematic_video():
    vdir = r'c:\Users\DELL\OneDrive\Zed\Naresh syndicate\public\assets\video'
    out_path = os.path.join(vdir, 'naresh_syndicates_cinematic_intro.mp4')
    
    # Target 1080p 60fps
    W, H = 1920, 1080
    FPS = 60
    TOTAL_FRAMES = 600 # 10 seconds
    
    # Load all keyframes and resize to 1080p
    files = [
        'scene1_components_exploded.jpg',
        'scene2_machine_assembled.jpg',
        'scene3_machines_operating.jpg',
        'scene4_garment_stitched.jpg',
        'scene5_machines_exit.jpg',
        'scene6_hero_final_reveal.jpg'
    ]
    
    scenes = []
    for f in files:
        img_path = os.path.join(vdir, f)
        img = cv2.imread(img_path)
        if img is None:
            raise FileNotFoundError(f"Missing {img_path}")
        img_resized = cv2.resize(img, (W, H), interpolation=cv2.INTER_LANCZOS4)
        scenes.append(img_resized)
        
    s1_exploded = scenes[0]
    s2_assembled = scenes[1]
    s3_operating = scenes[2]
    s4_garment = scenes[3]
    s5_exit = scenes[4]
    s6_hero = scenes[5]
    
    # Pure white starting canvas
    pure_white = np.full((H, W, 3), 255, dtype=np.uint8)
    
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    writer = cv2.VideoWriter(out_path, fourcc, FPS, (W, H))
    
    print(f"Rendering {TOTAL_FRAMES} frames @ {FPS} FPS to {out_path}...")
    
    for f_idx in range(TOTAL_FRAMES):
        t = f_idx / TOTAL_FRAMES # 0.0 to 1.0
        
        # 1. Start with completely clean bright white background (0 to 45 frames: 0.0s - 0.75s)
        if f_idx < 45:
            progress = f_idx / 45.0
            frame = pure_white.copy()
            # Very faint vignette breathing
            if progress > 0.5:
                blend = (progress - 0.5) * 2.0
                alpha = ease_out_cubic(blend) * 0.2
                frame = cv2.addWeighted(pure_white, 1 - alpha, s1_exploded, alpha, 0)
                
        # 2. Components enter from different directions, float & rotate (45 to 165: 0.75s - 2.75s)
        elif f_idx < 165:
            local_t = (f_idx - 45) / 120.0
            eased_t = ease_out_cubic(local_t)
            
            # Dynamic camera zoom and slow pan
            scale = 1.08 - (0.08 * eased_t)
            M = cv2.getRotationMatrix2D((W / 2, H / 2), 0.5 * (1.0 - eased_t), scale)
            warped = cv2.warpAffine(s1_exploded, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
            
            # Smooth fade in from white
            alpha = min(1.0, local_t * 1.5)
            frame = cv2.addWeighted(pure_white, 1.0 - alpha, warped, alpha, 0)
            
            # Subtle particle/mechanical sparkles
            if local_t > 0.4:
                spark_t = (local_t - 0.4) / 0.6
                cx = int(W * 0.45 + 150 * math.sin(spark_t * 8))
                cy = int(H * 0.5 + 80 * math.cos(spark_t * 6))
                cv2.circle(frame, (cx, cy), 4, (255, 255, 255), -1)
                
        # 3. Synchronized mechanical assembly into fully functional machines (165 to 270: 2.75s - 4.5s)
        elif f_idx < 270:
            local_t = (f_idx - 165) / 105.0
            eased_t = ease_in_out_quad(local_t)
            
            # Morph from exploded to assembled
            frame = cv2.addWeighted(s1_exploded, 1.0 - eased_t, s2_assembled, eased_t, 0)
            
            # Mechanical alignment flash at lock-in (around local_t = 0.85)
            if 0.80 <= local_t <= 0.95:
                flash_intensity = math.sin((local_t - 0.80) / 0.15 * math.pi) * 0.25
                frame = cv2.addWeighted(frame, 1.0, pure_white, flash_intensity, 0)
                
        # 4. Machines start operating: needles moving, threads flowing (270 to 400: 4.5s - 6.67s)
        elif f_idx < 400:
            local_t = (f_idx - 270) / 130.0
            eased_t = ease_out_cubic(local_t)
            
            # Transition to dual operating machines
            if local_t < 0.25:
                sub_t = local_t / 0.25
                frame = cv2.addWeighted(s2_assembled, 1.0 - sub_t, s3_operating, sub_t, 0)
            else:
                frame = s3_operating.copy()
                
            # Needle rapid reciprocating micro-vibration
            needle_vib = int(3 * math.sin(f_idx * 1.8))
            M = np.float32([[1, 0, 0], [0, 1, needle_vib]])
            # Apply only around needle region (x: 200..600, y: 400..750)
            roi = frame[400:750, 200:600]
            roi_warped = cv2.warpAffine(roi, M, (roi.shape[1], roi.shape[0]), borderMode=cv2.BORDER_REPLICATE)
            frame[400:750, 200:600] = roi_warped
            
            # Precision laser alignment line pulsating
            laser_alpha = 0.4 + 0.3 * math.sin(f_idx * 0.4)
            overlay = frame.copy()
            cv2.line(overlay, (0, 720), (W, 720), (40, 40, 230), 2)
            frame = cv2.addWeighted(frame, 1.0 - laser_alpha, overlay, laser_alpha, 0)
            
        # 5. Fabric transforms into beautifully stitched tailored garment (400 to 495: 6.67s - 8.25s)
        elif f_idx < 495:
            local_t = (f_idx - 400) / 95.0
            eased_t = ease_in_out_quad(local_t)
            
            # Transform from stitching operation into finished garment
            if local_t < 0.35:
                sub_t = local_t / 0.35
                frame = cv2.addWeighted(s3_operating, 1.0 - sub_t, s4_garment, sub_t, 0)
            else:
                # Garment showcase with smooth forward float
                garment_t = (local_t - 0.35) / 0.65
                zoom = 1.0 + 0.05 * garment_t
                M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, zoom)
                frame = cv2.warpAffine(s4_garment, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
                
                # As garment finishes its showcase, start gliding upward/out
                if garment_t > 0.7:
                    exit_t = (garment_t - 0.7) / 0.3
                    y_offset = int(-H * 0.15 * ease_in_cubic(exit_t))
                    M_exit = np.float32([[1, 0, 0], [0, 1, y_offset]])
                    frame = cv2.warpAffine(frame, M_exit, (W, H), borderValue=(255, 255, 255))
                    
        # 6. Machines elegantly move towards sides and disappear (495 to 550: 8.25s - 9.17s)
        elif f_idx < 550:
            local_t = (f_idx - 495) / 55.0
            eased_t = ease_in_out_quad(local_t)
            
            # Morph from garment to exiting machines
            if local_t < 0.3:
                sub_t = local_t / 0.3
                frame = cv2.addWeighted(s4_garment, 1.0 - sub_t, s5_exit, sub_t, 0)
            else:
                frame = s5_exit.copy()
                
            # Motion blur effect as machines part
            blur_size = int(1 + 6 * math.sin(local_t * math.pi))
            if blur_size % 2 == 0:
                blur_size += 1
            frame = cv2.GaussianBlur(frame, (blur_size, 1), 0)
            
        # 7. Reveal the website's original hero section underneath (550 to 600: 9.17s - 10.0s)
        else:
            local_t = (f_idx - 550) / 50.0
            eased_t = ease_out_cubic(local_t)
            
            # Seamless crossfade into the exact website hero section
            frame = cv2.addWeighted(s5_exit, 1.0 - eased_t, s6_hero, eased_t, 0)
            
        writer.write(frame)
        
        if f_idx % 60 == 0:
            print(f"Frame {f_idx}/{TOTAL_FRAMES} ({(f_idx/TOTAL_FRAMES)*100:.1f}%) rendered")
            
    writer.release()
    print("SUCCESS: naresh_syndicates_cinematic_intro.mp4 generated completely!")

if __name__ == '__main__':
    render_cinematic_video()
