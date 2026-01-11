import torch
import torch.nn as nn
import torch.nn.functional as F

# ------------------------------
# Squeeze-and-Excitation block
# ------------------------------
class SEBlock(nn.Module):
    def __init__(self, channels, reduction=16):
        super().__init__()
        self.fc1 = nn.Linear(channels, channels // reduction)
        self.fc2 = nn.Linear(channels // reduction, channels)

    def forward(self, x):
        b, c, _, _ = x.size()
        y = x.mean((2, 3))      # Global Average Pooling
        y = F.gelu(self.fc1(y))
        y = torch.sigmoid(self.fc2(y)).view(b, c, 1, 1)
        return x * y

# ------------------------------
# Convolutional Block
# ------------------------------
class ConvBlock(nn.Module):
    def __init__(self, in_ch, out_ch, kernel_size=3, stride=1, se=False):
        super().__init__()
        self.conv = nn.Conv2d(in_ch, out_ch, kernel_size, stride=stride, padding=kernel_size//2, bias=False)
        self.bn = nn.BatchNorm2d(out_ch)
        self.act = nn.GELU()            # <- GELU instead of ReLU
        self.se = SEBlock(out_ch) if se else nn.Identity()

    def forward(self, x):
        x = self.conv(x)
        x = self.bn(x)
        x = self.act(x)
        x = self.se(x)
        return x

# ------------------------------
# Patch Branch for local features
# ------------------------------
class PatchBranch(nn.Module):
    def __init__(self, in_ch=256):
        super().__init__()
        self.conv = nn.Sequential(
            ConvBlock(in_ch, 128),
            ConvBlock(128, 64)
        )
        self.classifier = nn.Conv2d(64, 1, 1)

    def forward(self, x):
        feat = self.conv(x)
        patch_scores = self.classifier(feat)
        return patch_scores

# ------------------------------
# TrueViewNetLite (Name corrected)
# ------------------------------
class TrueViewNetLite(nn.Module):
    def __init__(self):
        super().__init__()
        self.front = ConvBlock(3, 16)
        
        self.stage1 = ConvBlock(16, 32, stride=2, se=True)
        self.stage2 = ConvBlock(32, 64, stride=2, se=True)
        self.stage3 = ConvBlock(64, 128, stride=2, se=True)
        self.stage4 = ConvBlock(128, 256, stride=2, se=True)
        self.stage5 = ConvBlock(256, 256, stride=2, se=True) # additional block

        self.global_pool = nn.AdaptiveAvgPool2d(1)
        self.patch_branch = PatchBranch(256)
        self.fc = nn.Sequential(
            nn.Linear(256, 128),
            nn.GELU(),      # <- GELU instead of ReLU
            nn.Dropout(0.3),
            nn.Linear(128, 1)
        )

    def forward(self, x):
        x = self.front(x)
        x = self.stage1(x)
        x = self.stage2(x)
        x = self.stage3(x)
        x = self.stage4(x)
        x = self.stage5(x)

        global_feat = self.global_pool(x).flatten(1)
        out_class = self.fc(global_feat)
        out_patch = self.patch_branch(x)
        return out_class, out_patch