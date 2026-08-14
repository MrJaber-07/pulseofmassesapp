using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Domain.Entities;
using Infrastructure.Security.Entities;

namespace Infrastructure.Data;

public partial class ApplicationDbContext : IdentityDbContext<ApplicationUser, IdentityRole, string>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Security.Entities.RefreshToken> RefreshTokens { get; set; }

    // Voter Application Entities
    public virtual DbSet<Village> Villages { get; set; }
    public virtual DbSet<Booth> Booths { get; set; }
    public virtual DbSet<Caste> Castes { get; set; }
    public virtual DbSet<SubCaste> SubCastes { get; set; }
    public virtual DbSet<Voter> Voters { get; set; }
    public virtual DbSet<PoliticalParty> PoliticalParties { get; set; }

    public DbSet<VoterDataByPdf> VoterDataByPdfs { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Village Configuration
        modelBuilder.Entity<Village>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.HasIndex(e => e.Name).IsUnique();
        });

        // Booth Configuration
        modelBuilder.Entity<Booth>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.BoothNumber).IsRequired();

            entity.HasOne(e => e.Village)
                  .WithMany(v => v.Booths)
                  .HasForeignKey(e => e.VillageId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // Caste Configuration
        modelBuilder.Entity<Caste>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(50);
            entity.HasIndex(e => e.Name).IsUnique();
        });

        // SubCaste Configuration
        modelBuilder.Entity<SubCaste>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(50);

            entity.HasOne(e => e.Caste)
                  .WithMany(c => c.SubCastes)
                  .HasForeignKey(e => e.CasteId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // PoliticalParty Configuration
        modelBuilder.Entity<PoliticalParty>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Code).HasMaxLength(20);
            entity.Property(e => e.ColorHex).HasMaxLength(10).HasDefaultValue("#1976d2");
            entity.HasIndex(e => e.Name).IsUnique();
        });

        // Voter Configuration
        modelBuilder.Entity<Voter>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.Property(e => e.EPICNo).IsRequired().HasMaxLength(20);
            entity.HasIndex(e => e.EPICNo).IsUnique();

            entity.Property(e => e.FullName).IsRequired().HasMaxLength(150);
            entity.Property(e => e.FatherOrHusbandName).HasMaxLength(150);
            entity.Property(e => e.Surname).HasMaxLength(100);
            entity.Property(e => e.HouseNo).HasMaxLength(50);
            entity.Property(e => e.Gender).IsRequired().HasMaxLength(10);
            entity.Property(e => e.Status).IsRequired().HasMaxLength(20).HasDefaultValue("Active");
            entity.Property(e => e.Reason).HasMaxLength(255);

            entity.HasOne(e => e.Booth)
                  .WithMany(b => b.Voters)
                  .HasForeignKey(e => e.BoothId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.SubCaste)
                  .WithMany(s => s.Voters)
                  .HasForeignKey(e => e.SubCasteId)
                  .OnDelete(DeleteBehavior.SetNull);

            // Optional Foreign Key Relationship to PoliticalParty
            entity.HasOne(e => e.PreferredParty)
                  .WithMany()
                  .HasForeignKey(e => e.PreferredPartyId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}